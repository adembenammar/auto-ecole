import type { Metadata } from "next"

import { getPlanningSemaine } from "@/lib/donnees/requetes"

import { PlanningSemaine } from "./planning-semaine"

export const metadata: Metadata = { title: "Planning" }

export default async function Planning() {
  const donnees = await getPlanningSemaine()
  return <PlanningSemaine donnees={donnees} />
}
