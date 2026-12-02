"use server"

// Dossier de l'élève, côté administration : vérification des pièces déposées et
// saisie des examens (code, conduite).
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, ROLES_GESTION, sessionAutorisee } from "@/lib/auth"
import { versDate } from "@/lib/dates"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { envoyerAEleve } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"

const SchemaVerification = z.object({
  documentId: z.string().min(1),
  decision: z.enum(["valide", "refuse"]),
  motif: z.string().trim().max(200).optional(),
})

export async function verifierDocument(entree: z.infer<typeof SchemaVerification>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaVerification.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: "Décision invalide." }
  const { documentId, decision, motif } = a.data
  if (decision === "refuse" && !motif) return { ok: false as const, erreur: "Indiquez le motif du refus pour l'élève." }

  const d = await prisma.document.findUnique({ where: { id: documentId } })
  if (!d) return { ok: false as const, erreur: "Document introuvable." }
  if (d.statut !== "a_verifier") return { ok: false as const, erreur: "Ce document n'est pas en attente de vérification." }

  await prisma.$transaction([
    prisma.document.update({
      where: { id: documentId },
      // Refusé : la pièce redevient « manquante », l'élève doit en déposer une autre.
      data: decision === "valide" ? { statut: "valide" } : { statut: "manquant", depotLe: null },
    }),
    prisma.notification.create({
      data: {
        role: "eleve",
        eleveId: d.eleveId,
        type: decision === "valide" ? "succes" : "alerte",
        titre: decision === "valide" ? "Document validé" : "Document refusé",
        texte: decision === "valide" ? `« ${d.nom} » est validé.` : `« ${d.nom} » : ${motif}. Merci d'en déposer un nouveau.`,
        creeLe: versDate(MAINTENANT),
      },
    }),
  ])
  // E-mail à l'élève en cas de refus, pour qu'il réagisse sans attendre.
  if (decision === "refuse") {
    await envoyerAEleve(
      d.eleveId,
      { nom: "Document refusé", canal: "email", texte: `Bonjour {prénom}, la pièce « ${d.nom} » n'a pas pu être acceptée : ${motif}. Merci d'en déposer une nouvelle depuis votre espace.` },
      {},
      `Pièce à redéposer : ${d.nom}`
    )
    updateTag(TAGS.administratif)
  }
  updateTag(TAGS.eleves)
  updateTag(TAGS.notifications)
  return { ok: true as const }
}

const SchemaExamen = z
  .object({
    eleveId: z.string().min(1),
    type: z.enum(["code", "conduite"]),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
    resultat: z.enum(["a_venir", "reussi", "echoue"]),
    note: z.number().int().min(0).max(40).optional(),
    commentaire: z.string().trim().max(300).optional(),
  })
  .refine((x) => (x.resultat === "a_venir") === (x.date > MAINTENANT.slice(0, 10)), {
    message: "Un examen à venir a une date future ; un résultat se saisit pour une date passée.",
  })
  .refine((x) => x.type !== "conduite" || x.note === undefined || x.note <= 31, { message: "La conduite est notée sur 31 points." })

export async function enregistrerExamen(entree: z.infer<typeof SchemaExamen>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaExamen.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Examen invalide." }
  const x = a.data
  const eleve = await prisma.eleve.findUnique({ where: { id: x.eleveId } })
  if (!eleve) return { ok: false as const, erreur: "Élève introuvable." }

  await prisma.$transaction(async (tx) => {
    await tx.examen.create({ data: { ...x, date: versDate(x.date) } })
    // Permis obtenu : le dossier est clos. Inscrit à la conduite : en attente d'examen.
    if (x.type === "conduite" && x.resultat === "reussi") {
      await tx.eleve.update({ where: { id: x.eleveId }, data: { statut: "permis_obtenu" } })
    } else if (x.type === "conduite" && x.resultat === "a_venir" && eleve.statut === "en_formation") {
      await tx.eleve.update({ where: { id: x.eleveId }, data: { statut: "attente_examen" } })
    } else if (x.type === "conduite" && x.resultat === "echoue" && eleve.statut === "attente_examen") {
      await tx.eleve.update({ where: { id: x.eleveId }, data: { statut: "en_formation" } })
    }
    await tx.notification.create({
      data: {
        role: "eleve",
        eleveId: x.eleveId,
        type: x.resultat === "echoue" ? "alerte" : x.resultat === "reussi" ? "succes" : "info",
        titre: x.resultat === "a_venir" ? "Examen planifié" : "Résultat d'examen",
        texte: `${x.type === "code" ? "Code" : "Conduite"} du ${x.date.slice(8, 10)}/${x.date.slice(5, 7)} : ${
          x.resultat === "a_venir" ? "date confirmée" : x.resultat === "reussi" ? "réussi, félicitations !" : "non obtenu, on continue ensemble"
        }.`,
        creeLe: versDate(MAINTENANT),
      },
    })
  })
  updateTag(TAGS.eleves)
  updateTag(TAGS.notifications)
  return { ok: true as const }
}
