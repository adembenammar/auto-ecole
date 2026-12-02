import { ajouterMinutes, versDate } from "@/lib/dates"
import type { Lecon } from "@/lib/types"

export type Conflit = {
  type: "moniteur" | "vehicule" | "eleve"
  lecon: Lecon
  avec: Lecon
}

const actives = (l: Lecon) => l.statut === "planifiee" || l.statut === "effectuee"

function chevauchent(a: Lecon, b: Lecon) {
  const debutA = versDate(a.debut).getTime()
  const finA = versDate(ajouterMinutes(a.debut, a.dureeMin)).getTime()
  const debutB = versDate(b.debut).getTime()
  const finB = versDate(ajouterMinutes(b.debut, b.dureeMin)).getTime()
  return debutA < finB && debutB < finA
}

/**
 * F-23 : un moniteur, un véhicule ou un élève ne peut pas avoir deux leçons
 * qui se chevauchent. Chaque paire n'est signalée qu'une fois.
 */
export function detecterConflits(lecons: Lecon[]): Conflit[] {
  const liste = lecons.filter(actives)
  const conflits: Conflit[] = []
  for (let i = 0; i < liste.length; i++) {
    for (let j = i + 1; j < liste.length; j++) {
      const a = liste[i]
      const b = liste[j]
      if (!chevauchent(a, b)) continue
      if (a.moniteurId === b.moniteurId) conflits.push({ type: "moniteur", lecon: b, avec: a })
      else if (a.vehiculeId === b.vehiculeId) conflits.push({ type: "vehicule", lecon: b, avec: a })
      else if (a.eleveId === b.eleveId) conflits.push({ type: "eleve", lecon: b, avec: a })
    }
  }
  return conflits
}
