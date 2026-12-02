// Séries d'exemple pour les indicateurs du tableau de bord (F-60, F-61).
// Elles seront calculées à partir de l'historique une fois la base en place.

/** Semaines ISO 35 à 42 (fin août → semaine du 12 octobre 2026) */
export const leconsParSemaine = [
  { semaine: "S35", lecons: 142 },
  { semaine: "S36", lecons: 151 },
  { semaine: "S37", lecons: 138 },
  { semaine: "S38", lecons: 160 },
  { semaine: "S39", lecons: 171 },
  { semaine: "S40", lecons: 165 },
  { semaine: "S41", lecons: 178 },
  { semaine: "S42", lecons: 184 },
]

/** Taux d'absence (%) par semaine. Référence avant l'application : 8,7 %. */
export const tauxAbsenceParSemaine = [
  { semaine: "S35", taux: 8.7 },
  { semaine: "S36", taux: 8.4 },
  { semaine: "S37", taux: 8.1 },
  { semaine: "S38", taux: 7.6 },
  { semaine: "S39", taux: 7.2 },
  { semaine: "S40", taux: 6.8 },
  { semaine: "S41", taux: 6.5 },
  { semaine: "S42", taux: 6.1 },
]

export const absenceReference = 8.7
/** Objectif du cahier des charges : −30 % d'absences */
export const absenceObjectif = Math.round(absenceReference * 0.7 * 10) / 10

export const tauxOccupationParSemaine = [74, 76, 73, 78, 80, 79, 81, 82]
export const elevesActifsParMois = [118, 121, 124, 127, 129, 131, 134, 137]
