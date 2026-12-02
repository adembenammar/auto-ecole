import type {
  Competence,
  Moniteur,
  Parametres,
  Utilisateur,
  Vehicule,
} from "@/lib/types"

/**
 * Date et heure de référence des données d'exemple : toutes les maquettes
 * sont dessinées pour le vendredi 16 octobre 2026 en fin de matinée.
 */
export const MAINTENANT = "2026-10-16T10:30"

export const parametres: Parametres = {
  nomAutoEcole: "[Nom de l'auto-école]",
  delaiAnnulationHeures: 48,
  moduleMLActif: true,
  afficherEstimationEleve: true,
}

export const utilisateurs: Utilisateur[] = [
  { id: "u-admin", prenom: "Nadia", nom: "R.", role: "admin" },
  { id: "u-karim", prenom: "Karim", nom: "M.", role: "moniteur" },
  { id: "u-yanis", prenom: "Yanis", nom: "Haddad", role: "eleve" },
]

export const vehicules: Vehicule[] = [
  { id: "v-clio2", modele: "Clio 2", boite: "manuelle", immatriculation: "AB-123-CD" },
  { id: "v-208", modele: "208", boite: "automatique", immatriculation: "EF-456-GH" },
  { id: "v-polo", modele: "Polo", boite: "manuelle", immatriculation: "IJ-789-KL" },
]

export const moniteurs: Moniteur[] = [
  { id: "m-karim", prenom: "Karim", nom: "M.", heuresSemaine: 31, heuresContrat: 35, vehiculeId: "v-clio2" },
  { id: "m-leila", prenom: "Leïla", nom: "T.", heuresSemaine: 27, heuresContrat: 35, vehiculeId: "v-208" },
  { id: "m-marc", prenom: "Marc", nom: "D.", heuresSemaine: 33, heuresContrat: 35, vehiculeId: "v-polo" },
]

/** Fiche de compétences, échelle fixe à 4 niveaux (F-34) */
export const competences: Competence[] = [
  { id: "c1", libelle: "Maîtriser le véhicule" },
  { id: "c2", libelle: "Appréhender la route" },
  { id: "c3", libelle: "Manœuvres" },
  { id: "c4", libelle: "Circuler en conditions difficiles" },
  { id: "c5", libelle: "Conduite autonome" },
]
