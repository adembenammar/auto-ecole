import type { CreneauLibere, Indisponibilite, Lecon } from "@/lib/types"

type Saisie = Omit<Lecon, "id" | "dureeMin" | "deplacements" | "lieuRdv"> &
  Partial<Pick<Lecon, "dureeMin" | "deplacements" | "lieuRdv">>

let compteur = 0
const lecon = (l: Saisie): Lecon => ({
  id: `l-${String(++compteur).padStart(3, "0")}`,
  dureeMin: 60,
  deplacements: 0,
  lieuRdv: "RDV agence",
  ...l,
})

// Semaine du lundi 12 au samedi 17 octobre 2026, plus quelques leçons
// antérieures et à venir pour l'historique et le compteur d'heures.
export const lecons: Lecon[] = [
  // --- Historique de Yanis (semaine précédente) ---
  lecon({ eleveId: "yanis-haddad", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-05T09:00", statut: "absence", reserveeLe: "2026-09-20", commentaire: "Non prévenue" }),
  lecon({ eleveId: "yanis-haddad", moniteurId: "m-leila", vehiculeId: "v-208", debut: "2026-10-08T14:00", statut: "effectuee", reserveeLe: "2026-09-29", commentaire: "Ronds-points maîtrisés" }),

  // --- Lundi 12 ---
  lecon({ eleveId: "yanis-haddad", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-12T09:00", statut: "effectuee", reserveeLe: "2026-10-01", commentaire: "Bon contrôle en ville, on revoit le créneau la prochaine fois." }),
  lecon({ eleveId: "sarah-mansour", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-12T10:00", dureeMin: 120, statut: "effectuee", reserveeLe: "2026-10-02" }),
  lecon({ eleveId: "hugo-lefevre", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-12T15:00", statut: "effectuee", reserveeLe: "2026-10-05", lieuRdv: "RDV lycée" }),
  lecon({ eleveId: "ines-ben-salah", moniteurId: "m-leila", vehiculeId: "v-208", debut: "2026-10-12T10:00", statut: "effectuee", reserveeLe: "2026-10-03" }),

  // --- Mardi 13 ---
  lecon({ eleveId: "nour-amrani", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-13T08:00", statut: "effectuee", reserveeLe: "2026-10-06", lieuRdv: "RDV gare" }),
  lecon({ eleveId: "adam-bouzid", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-13T11:00", statut: "effectuee", reserveeLe: "2026-10-01" }),
  lecon({ eleveId: "thomas-girard", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-13T14:00", statut: "absence", reserveeLe: "2026-09-28" }),
  lecon({ eleveId: "lina-rousseau", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-13T16:00", statut: "effectuee", reserveeLe: "2026-10-07" }),
  lecon({ eleveId: "amira-khelifi", moniteurId: "m-marc", vehiculeId: "v-polo", debut: "2026-10-13T09:00", statut: "effectuee", reserveeLe: "2026-10-08" }),

  // --- Mercredi 14 ---
  lecon({ eleveId: "yanis-haddad", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-14T09:00", statut: "annulation_tardive", reserveeLe: "2026-10-02", commentaire: "Annulée 6 h avant · décomptée du forfait" }),
  lecon({ eleveId: "lucas-petit", moniteurId: "m-leila", vehiculeId: "v-208", debut: "2026-10-14T11:00", statut: "effectuee", reserveeLe: "2026-10-09" }),

  // --- Jeudi 15 ---
  lecon({ eleveId: "thomas-girard", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-15T10:00", statut: "effectuee", reserveeLe: "2026-10-05" }),
  lecon({ eleveId: "lina-rousseau", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-15T15:00", statut: "effectuee", reserveeLe: "2026-10-09" }),
  lecon({ eleveId: "chloe-martin", moniteurId: "m-marc", vehiculeId: "v-polo", debut: "2026-10-15T14:00", statut: "effectuee", reserveeLe: "2026-10-01" }),

  // --- Vendredi 16 (aujourd'hui) ---
  lecon({ eleveId: "yanis-haddad", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-16T09:00", statut: "planifiee", reserveeLe: "2026-09-25" }),
  lecon({ eleveId: "nour-amrani", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-16T11:00", statut: "planifiee", reserveeLe: "2026-10-10", lieuRdv: "RDV gare", aTravailler: ["Examen blanc"] }),
  lecon({ eleveId: "hugo-lefevre", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-16T13:00", statut: "planifiee", reserveeLe: "2026-10-12", lieuRdv: "RDV lycée", aTravailler: ["Démarrage en côte", "Rétroviseurs"] }),
  lecon({ eleveId: "lina-rousseau", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-16T15:00", statut: "annulee", reserveeLe: "2026-10-08", commentaire: "Annulée 3 jours avant" }),
  lecon({ eleveId: "thomas-girard", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-16T17:00", statut: "planifiee", reserveeLe: "2026-10-01", aTravailler: ["Voie rapide", "Ronds-points"] }),
  lecon({ eleveId: "lucas-petit", moniteurId: "m-leila", vehiculeId: "v-208", debut: "2026-10-16T11:00", statut: "planifiee", reserveeLe: "2026-10-12" }),
  lecon({ eleveId: "ines-ben-salah", moniteurId: "m-leila", vehiculeId: "v-208", debut: "2026-10-16T14:00", statut: "planifiee", reserveeLe: "2026-10-06", deplacements: 2 }),
  lecon({ eleveId: "sarah-mansour", moniteurId: "m-marc", vehiculeId: "v-polo", debut: "2026-10-16T10:00", statut: "planifiee", reserveeLe: "2026-10-01", deplacements: 1 }),
  lecon({ eleveId: "amira-khelifi", moniteurId: "m-marc", vehiculeId: "v-polo", debut: "2026-10-16T16:00", statut: "planifiee", reserveeLe: "2026-10-14" }),

  // --- Samedi 17 ---
  lecon({ eleveId: "hugo-lefevre", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-17T09:00", statut: "planifiee", reserveeLe: "2026-10-13", lieuRdv: "RDV lycée" }),
  lecon({ eleveId: "adam-bouzid", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-17T10:00", statut: "planifiee", reserveeLe: "2026-10-11" }),
  // Conflit volontaire : la Clio 2 est aussi réservée par Marc D. à 11:00.
  lecon({ eleveId: "mehdi-rahmani", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-17T11:00", statut: "planifiee", reserveeLe: "2026-10-16" }),
  lecon({ eleveId: "chloe-martin", moniteurId: "m-marc", vehiculeId: "v-clio2", debut: "2026-10-17T11:00", statut: "planifiee", reserveeLe: "2026-10-09", commentaire: "Polo en révision" }),

  // --- Semaine suivante ---
  lecon({ eleveId: "yanis-haddad", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-19T10:00", statut: "planifiee", reserveeLe: "2026-10-12" }),
]

export const indisponibilites: Indisponibilite[] = [
  { id: "i-001", moniteurId: "m-karim", debut: "2026-10-14T14:00", dureeMin: 180, motif: "Formation" },
]

export const creneauxLiberes: CreneauLibere[] = [
  { id: "cl-001", moniteurId: "m-karim", vehiculeId: "v-clio2", debut: "2026-10-16T15:00", dureeMin: 60, elevesNotifies: 3 },
]

/** Horaires d'ouverture : 08:00–18:00, le samedi jusqu'à 13:00 */
export const horaires = {
  ouverture: 8,
  fermeture: 18,
  fermetureSamedi: 13,
}
