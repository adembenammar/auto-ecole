import type { Metadata } from "next"

import { PlanningSemaine } from "@/app/(admin)/admin/planning/planning-semaine"
import { exigerSession } from "@/lib/auth"
import { getPlanningSemaine } from "@/lib/donnees/requetes"

export const metadata: Metadata = { title: "Mon planning" }

export default async function MonPlanning() {
  const moniteurId = (await exigerSession(["moniteur"])).moniteurId!
  const donnees = await getPlanningSemaine()
  // Le moniteur ne voit que ses propres leçons et conflits.
  const restreint = {
    ...donnees,
    eleves: [],
    lecons: donnees.lecons.filter((l) => l.moniteurId === moniteurId),
    conflits: donnees.conflits.filter((c) => c.lecon.moniteurId === moniteurId || c.avec.moniteurId === moniteurId),
  }
  return <PlanningSemaine donnees={restreint} moniteurFixe={moniteurId} />
}
