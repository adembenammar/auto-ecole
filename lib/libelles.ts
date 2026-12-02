import type { StatutEleve, StatutLecon } from "@/lib/types"

export const STATUT_ELEVE: Record<StatutEleve, string> = {
  en_formation: "En formation",
  attente_examen: "En attente d'examen",
  permis_obtenu: "Permis obtenu",
  abandon: "Abandon",
}

/** Symbole + texte, jamais la couleur seule */
export const STATUT_LECON: Record<StatutLecon, string> = {
  planifiee: "◷ Planifiée",
  effectuee: "✓ Effectuée",
  absence: "✕ Absence",
  annulation_tardive: "⟲ Annulée tard.",
  annulee: "— Annulée",
}

export const euros = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n)
