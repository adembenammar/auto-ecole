/** Horaires d'ouverture d'un jour (« 08:00 » → « 18:00 »). */
export type HoraireJour = { ouverture: string; fermeture: string }

const hh = (h: number) => `${String(h).padStart(2, "0")}:00`

/** Six jours, du lundi au samedi : horaires enregistrés, sinon déduits des heures générales. */
export function horairesParJour(p: {
  horairesJours: unknown
  heureOuverture: number
  heureFermeture: number
  heureFermetureSamedi: number
}): HoraireJour[] {
  const enregistres = Array.isArray(p.horairesJours) ? (p.horairesJours as HoraireJour[]) : null
  if (enregistres?.length === 6) return enregistres
  return Array.from({ length: 6 }, (_, i) => ({
    ouverture: hh(p.heureOuverture),
    fermeture: hh(i === 5 ? p.heureFermetureSamedi : p.heureFermeture),
  }))
}

/** « 08:30 » → 8,5 */
export const enHeures = (hhmm: string) => Number(hhmm.slice(0, 2)) + Number(hhmm.slice(3, 5)) / 60
