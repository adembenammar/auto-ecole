"use server"

// F-77 : retour de l'utilisateur sur une prédiction (« utile » / « pas utile »).
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, ROLES_GESTION, sessionAutorisee } from "@/lib/auth"
import { TAGS } from "@/lib/donnees/depuis-base"
import { prisma } from "@/lib/prisma"

const SchemaRetour = z.object({ utile: z.boolean(), cible: z.string().max(100).optional() })

export async function enregistrerRetourPrediction(entree: z.infer<typeof SchemaRetour>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const analyse = SchemaRetour.safeParse(entree)
  if (!analyse.success) return { ok: false as const }
  await prisma.retourPrediction.create({ data: analyse.data })
  updateTag(TAGS.predictions)
  return { ok: true as const }
}

/** Recalcule les scores de préparation (M2) via le service ML FastAPI. */
export async function recalculerScores() {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const url = process.env.ML_URL ?? "http://127.0.0.1:8000"
  try {
    const r = await fetch(`${url}/recalculer`, {
      method: "POST",
      headers: { "X-Cle-Service": process.env.ML_CLE ?? "" },
      signal: AbortSignal.timeout(30_000),
    })
    if (!r.ok) return { ok: false as const, erreur: `Le service ML a répondu ${r.status}.` }
    const b = (await r.json()) as { eleves: number; version: string }
    updateTag(TAGS.predictions)
    return { ok: true as const, eleves: b.eleves, version: b.version }
  } catch {
    return { ok: false as const, erreur: "Service ML injoignable : lancez-le avec « npm run ml »." }
  }
}
