"use server"

// Espace moniteur : semaine type, absences, coordonnées et préférences.
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, sessionAutorisee } from "@/lib/auth"
import { versDate } from "@/lib/dates"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { prisma } from "@/lib/prisma"
import { enHeures, horairesParJour } from "@/lib/services/horaires"

/** { "0": [[8, 12], [13, 18]], … } avec 0 = lundi … 5 = samedi */
const SchemaDisponibilites = z.record(
  z.enum(["0", "1", "2", "3", "4", "5"]),
  z.array(z.tuple([z.number().int().min(0).max(23), z.number().int().min(1).max(24)]).refine(([a, b]) => a < b))
)

export async function enregistrerDisponibilites(moniteurId: string, disponibilites: Record<string, [number, number][]>) {
  const session = await sessionAutorisee(["moniteur"])
  if (!session) return REFUS
  if (moniteurId !== session.moniteurId) return REFUS
  const a = SchemaDisponibilites.safeParse(disponibilites)
  if (!a.success) return { ok: false as const, erreur: "Grille invalide." }
  await prisma.moniteur.update({ where: { id: moniteurId }, data: { disponibilites: a.data } })
  updateTag(TAGS.referentiel)
  return { ok: true as const }
}

const SchemaAbsence = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
  motif: z.string().trim().min(1, "Indiquez un motif.").max(80),
})

/** Absence sur la journée entière ; renvoie le nombre de leçons à replanifier. */
export async function declarerAbsence(moniteurId: string, entree: z.infer<typeof SchemaAbsence>) {
  const session = await sessionAutorisee(["moniteur"])
  if (!session) return REFUS
  if (moniteurId !== session.moniteurId) return REFUS
  const a = SchemaAbsence.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Absence invalide." }
  const { date, motif } = a.data
  if (date < MAINTENANT.slice(0, 10)) return { ok: false as const, erreur: "Cette date est déjà passée." }

  const p = await prisma.parametres.findUniqueOrThrow({ where: { id: 1 } })
  const js = (versDate(date).getUTCDay() + 6) % 7
  if (js === 6) return { ok: false as const, erreur: "L'auto-école est fermée le dimanche." }
  const h = horairesParJour(p)[js]
  const debut = versDate(`${date}T${h.ouverture}`)
  const dureeMin = Math.round((enHeures(h.fermeture) - enHeures(h.ouverture)) * 60)

  const debutJour = versDate(date)
  const finJour = new Date(debutJour.getTime() + 86_400_000)
  const [, aReplanifier, m] = await prisma.$transaction([
    prisma.indisponibilite.create({ data: { moniteurId, debut, dureeMin, motif } }),
    prisma.lecon.count({ where: { moniteurId, statut: "planifiee", debut: { gte: debutJour, lt: finJour } } }),
    prisma.moniteur.findUniqueOrThrow({ where: { id: moniteurId } }),
  ])
  await prisma.notification.create({
    data: {
      role: "admin",
      type: aReplanifier ? "alerte" : "info",
      titre: "Absence d'un moniteur",
      texte: `${m.prenom} ${m.nom} : ${motif}, le ${date.slice(8, 10)}/${date.slice(5, 7)}.${aReplanifier ? ` ${aReplanifier} leçon(s) à replanifier.` : ""}`,
      creeLe: versDate(MAINTENANT),
    },
  })
  updateTag(TAGS.lecons)
  updateTag(TAGS.notifications)
  return { ok: true as const, aReplanifier }
}

const SchemaCoordonnees = z.object({
  telephone: z.string().trim().regex(/^[0-9+ ().-]{6,20}$/, "Numéro de téléphone invalide."),
  email: z.email("Adresse e-mail invalide."),
})

export async function enregistrerCoordonnees(moniteurId: string, entree: z.infer<typeof SchemaCoordonnees>) {
  const session = await sessionAutorisee(["moniteur"])
  if (!session) return REFUS
  if (moniteurId !== session.moniteurId) return REFUS
  const a = SchemaCoordonnees.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Coordonnées invalides." }
  const doublon = await prisma.moniteur.findFirst({ where: { email: a.data.email, id: { not: moniteurId } } })
  if (doublon) return { ok: false as const, erreur: "Cette adresse e-mail est déjà utilisée." }
  await prisma.moniteur.update({ where: { id: moniteurId }, data: a.data })
  updateTag(TAGS.referentiel)
  return { ok: true as const }
}

export async function enregistrerPreference(moniteurId: string, cle: string, actif: boolean) {
  const session = await sessionAutorisee(["moniteur"])
  if (!session) return REFUS
  if (moniteurId !== session.moniteurId) return REFUS
  if (!/^[a-z0-9-]{1,30}$/.test(cle)) return { ok: false as const }
  const m = await prisma.moniteur.findUniqueOrThrow({ where: { id: moniteurId } })
  const preferences = { ...((m.preferences ?? {}) as Record<string, boolean>), [cle]: actif }
  await prisma.moniteur.update({ where: { id: moniteurId }, data: { preferences } })
  updateTag(TAGS.referentiel)
  return { ok: true as const }
}
