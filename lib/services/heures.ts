import type { Eleve, Lecon, StatutLecon } from "@/lib/types"

/** Statuts décomptés du forfait (F-31, F-32) */
const DECOMPTES: StatutLecon[] = ["effectuee", "absence", "annulation_tardive"]

export type CompteurHeures = {
  incluses: number
  effectuees: number
  planifiees: number
  restantes: number
}

/** F-33 : heures réalisées, planifiées et restantes */
export function compteurHeures(eleve: Eleve, lecons: Lecon[]): CompteurHeures {
  const siennes = lecons.filter((l) => l.eleveId === eleve.id)
  const somme = (statuts: StatutLecon[]) =>
    siennes.filter((l) => statuts.includes(l.statut)).reduce((t, l) => t + l.dureeMin, 0) / 60

  const effectuees = eleve.heuresAvantHistorique + somme(DECOMPTES)
  const planifiees = somme(["planifiee"])
  const incluses = eleve.forfait.heuresIncluses
  return {
    incluses,
    effectuees,
    planifiees,
    restantes: Math.max(0, incluses - effectuees - planifiees),
  }
}
