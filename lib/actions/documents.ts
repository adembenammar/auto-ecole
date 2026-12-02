"use server"

// Dépôt d'une pièce du dossier par l'élève. Le fichier est enregistré dans la base
// (colonne « contenu ») : il reste disponible en ligne, où le disque du serveur n'est pas
// conservé. L'administrateur le vérifie ensuite.
import { updateTag } from "next/cache"

import { REFUS, sessionAutorisee } from "@/lib/auth"
import { versDate } from "@/lib/dates"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { prisma } from "@/lib/prisma"

/** 4 Mo : en ligne, Vercel refuse les requêtes de plus de 4,5 Mo. */
const TAILLE_MAX = 4 * 1024 * 1024
const TYPES: Record<string, string> = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png" }

export async function deposerDocument(formulaire: FormData) {
  const session = await sessionAutorisee(["eleve"])
  if (!session) return REFUS
  const eleveId = String(formulaire.get("eleveId") ?? "")
  if (eleveId !== session.eleveId) return REFUS
  const nom = String(formulaire.get("nom") ?? "")
  const fichier = formulaire.get("fichier")

  if (!(fichier instanceof File) || fichier.size === 0) return { ok: false as const, erreur: "Aucun fichier reçu." }
  if (fichier.size > TAILLE_MAX) return { ok: false as const, erreur: "Fichier trop lourd (4 Mo maximum)." }
  const extension = TYPES[fichier.type]
  if (!extension) return { ok: false as const, erreur: "Formats acceptés : PDF, JPG ou PNG." }

  const document = await prisma.document.findUnique({ where: { eleveId_nom: { eleveId, nom } } })
  if (!document) return { ok: false as const, erreur: "Pièce inconnue pour ce dossier." }
  if (document.statut === "valide") return { ok: false as const, erreur: "Cette pièce est déjà validée." }

  const contenu = new Uint8Array(await fichier.arrayBuffer())
  await prisma.$transaction([
    prisma.document.update({
      where: { id: document.id },
      data: {
        statut: "a_verifier",
        // Nom généré : jamais le nom fourni par le navigateur
        fichier: `${document.id}${extension}`,
        contenu,
        typeMime: fichier.type,
        depotLe: versDate(MAINTENANT.slice(0, 10)),
      },
    }),
    prisma.notification.create({
      data: { role: "admin", type: "info", titre: "Document à vérifier", texte: `« ${nom} » déposé.`, creeLe: versDate(MAINTENANT) },
    }),
  ])
  updateTag(TAGS.eleves)
  updateTag(TAGS.notifications)
  return { ok: true as const, date: MAINTENANT.slice(0, 10) }
}
