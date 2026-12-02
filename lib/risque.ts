export type NiveauPreparation = "pret" | "moyen" | "faible"

/** Score M2 : plus il est haut, plus l'élève est prêt. */
export function niveauPreparation(score: number): NiveauPreparation {
  if (score >= 70) return "pret"
  if (score >= 40) return "moyen"
  return "faible"
}

export function pourcentage(n: number) {
  return `${n} %`
}
