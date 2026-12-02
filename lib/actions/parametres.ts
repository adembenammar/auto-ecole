"use server"

// Réglages de l'auto-école (écran Paramètres) et du module prédictif (écran Modèle ML).
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, ROLES_GESTION, sessionAutorisee } from "@/lib/auth"
import { TAGS } from "@/lib/donnees/depuis-base"
import { prisma } from "@/lib/prisma"
import { enHeures } from "@/lib/services/horaires"

const Heure = z.string().regex(/^\d{2}:\d{2}$/)

const SchemaParametres = z
  .object({
    nomAutoEcole: z.string().trim().min(1, "Le nom est obligatoire.").max(120),
    telephone: z.string().trim().max(30),
    adresse: z.string().trim().max(200),
    dureeLeconMin: z.union([z.literal(45), z.literal(60), z.literal(90), z.literal(120)]),
    delaiAnnulationHeures: z.number().int().min(0).max(168),
    horairesJours: z.array(z.object({ ouverture: Heure, fermeture: Heure })).length(6),
    rappelVeille: z.boolean(),
    rappelH2: z.boolean(),
    afficherEstimationEleve: z.boolean(),
  })
  .refine((p) => p.horairesJours.every((h) => h.ouverture < h.fermeture), {
    message: "Chaque jour doit fermer après son ouverture.",
  })

export async function enregistrerParametres(entree: z.infer<typeof SchemaParametres>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaParametres.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Paramètres invalides." }
  const p = a.data
  const semaine = p.horairesJours.slice(0, 5)
  await prisma.parametres.update({
    where: { id: 1 },
    data: {
      ...p,
      // Heures générales gardées pour les écrans qui affichent une grille unique
      heureOuverture: Math.floor(Math.min(...p.horairesJours.map((h) => enHeures(h.ouverture)))),
      heureFermeture: Math.ceil(Math.max(...semaine.map((h) => enHeures(h.fermeture)))),
      heureFermetureSamedi: Math.ceil(enHeures(p.horairesJours[5].fermeture)),
    },
  })
  updateTag(TAGS.referentiel)
  return { ok: true as const }
}

const SchemaReglagesML = z
  .object({
    moduleMLActif: z.boolean(),
    afficherEstimationEleve: z.boolean(),
  })
  .partial()

export async function enregistrerReglagesML(entree: z.infer<typeof SchemaReglagesML>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaReglagesML.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: "Réglage invalide." }
  await prisma.parametres.update({ where: { id: 1 }, data: a.data })
  updateTag(TAGS.referentiel)
  return { ok: true as const }
}
