"use server"

// Écrans de gestion : paiements, relances, modèles de messages, notifications.
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, ROLES_GESTION, sessionAutorisee } from "@/lib/auth"
import { versDate } from "@/lib/dates"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { envoyerAEleve } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"

const SchemaPaiement = z.object({
  eleveId: z.string().min(1, "Choisissez un élève."),
  montant: z.number().int("Montant en euros entiers.").positive("Le montant doit être positif.").max(10_000),
  mode: z.enum(["carte", "virement", "especes", "cheque"]),
  objet: z.string().trim().min(1, "Précisez l'objet du paiement.").max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
})

export async function enregistrerPaiement(entree: z.infer<typeof SchemaPaiement>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaPaiement.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Paiement invalide." }
  const { eleveId, montant, mode, objet, date } = a.data
  if (date > MAINTENANT.slice(0, 10)) return { ok: false as const, erreur: "La date ne peut pas être dans le futur." }

  const eleve = await prisma.eleve.findUnique({ where: { id: eleveId } })
  if (!eleve) return { ok: false as const, erreur: "Élève introuvable." }

  await prisma.$transaction([
    prisma.paiement.create({ data: { eleveId, montant, mode, objet, date: versDate(date) } }),
    // Le solde dû diminue, sans devenir négatif (un trop-perçu reste visible dans l'historique).
    prisma.eleve.update({ where: { id: eleveId }, data: { soldeDu: Math.max(0, eleve.soldeDu - montant) } }),
    prisma.notification.create({
      data: {
        role: "admin",
        type: "succes",
        titre: "Paiement enregistré",
        texte: `${eleve.prenom} ${eleve.nom.charAt(0)}. : ${montant} €.`,
        creeLe: versDate(MAINTENANT),
      },
    }),
  ])
  updateTag(TAGS.administratif)
  updateTag(TAGS.eleves)
  updateTag(TAGS.notifications)
  return { ok: true as const }
}

/** Relance de paiement : journalisée avec le modèle « Relance de paiement ». */
export async function relancerPaiement(eleveId: string) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const eleve = await prisma.eleve.findUnique({ where: { id: eleveId } })
  if (!eleve) return { ok: false as const, erreur: "Élève introuvable." }
  if (eleve.soldeDu <= 0) return { ok: false as const, erreur: "Aucun solde à relancer." }
  const modele = await prisma.modeleMessage.findFirst({ where: { nom: "Relance de paiement" } })
  if (modele && !modele.actif) return { ok: false as const, erreur: "Le modèle « Relance de paiement » est désactivé." }
  const resultat = await envoyerAEleve(
    eleveId,
    {
      nom: "Relance de paiement",
      canal: modele?.canal ?? "email",
      texte: modele?.texte ?? "Bonjour {prénom}, un solde de {montant} reste à régler.",
    },
    { montant: `${eleve.soldeDu} €` },
    "Solde restant à régler"
  )
  updateTag(TAGS.administratif)
  if (resultat.statut === "echec") return { ok: false as const, erreur: `Envoi impossible : ${resultat.erreur}` }
  return { ok: true as const, local: resultat.statut === "local" }
}

export async function basculerModeleMessage(id: string, actif: boolean) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = z.object({ id: z.string().min(1), actif: z.boolean() }).safeParse({ id, actif })
  if (!a.success) return { ok: false as const }
  await prisma.modeleMessage.update({ where: { id }, data: { actif } })
  updateTag(TAGS.administratif)
  return { ok: true as const }
}

export async function marquerNotificationsLues(ids?: string[]) {
  const session = await sessionAutorisee(["admin", "moniteur", "eleve"])
  if (!session) return REFUS
  await prisma.notification.updateMany({
    where: {
      role: session.role,
      lue: false,
      ...(ids && { id: { in: ids } }),
      OR: [
        { eleveId: null, moniteurId: null },
        ...(session.eleveId ? [{ eleveId: session.eleveId }] : []),
        ...(session.moniteurId ? [{ moniteurId: session.moniteurId }] : []),
      ],
    },
    data: { lue: true },
  })
  updateTag(TAGS.notifications)
  return { ok: true as const }
}

/** Relance d'un élève sans leçon depuis longtemps (modèle « Relance élève inactif »). */
export async function relancerEleve(eleveId: string) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const eleve = await prisma.eleve.findUnique({ where: { id: eleveId } })
  if (!eleve) return { ok: false as const, erreur: "Élève introuvable." }
  const modele = await prisma.modeleMessage.findFirst({ where: { nom: "Relance élève inactif" } })
  const resultat = await envoyerAEleve(
    eleveId,
    {
      nom: "Relance élève inactif",
      canal: modele?.canal ?? "email",
      texte: modele?.texte ?? "Bonjour {prénom}, cela fait un moment ! Voici les prochains créneaux disponibles.",
    },
    {},
    "On reprend la route ?"
  )
  updateTag(TAGS.administratif)
  updateTag(TAGS.notifications)
  if (resultat.statut === "echec") return { ok: false as const, erreur: `Envoi impossible : ${resultat.erreur}` }
  return { ok: true as const, donnees: { local: resultat.statut === "local" } }
}
