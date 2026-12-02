// Modèle de données de l'application (cahier des charges §3 et §5).
// Ces types serviront de base au futur schéma de base de données.

export type Role = "admin" | "moniteur" | "eleve"

export type Utilisateur = {
  id: string
  prenom: string
  nom: string
  role: Role
}

export type Boite = "manuelle" | "automatique"

export type Moniteur = {
  id: string
  prenom: string
  nom: string
  /** Heures planifiées sur la semaine affichée */
  heuresSemaine: number
  heuresContrat: number
  vehiculeId: string
}

export type Vehicule = {
  id: string
  modele: string
  boite: Boite
  immatriculation: string
}

/** F-13 */
export type StatutEleve =
  | "en_formation"
  | "attente_examen"
  | "permis_obtenu"
  | "abandon"

/** Échelle fixe à 4 niveaux (F-34) */
export type Niveau = 1 | 2 | 3 | 4

export type CompetenceId = "c1" | "c2" | "c3" | "c4" | "c5"

export type Competence = {
  id: CompetenceId
  libelle: string
}

export type Forfait = {
  libelle: string
  heuresIncluses: number
  tarif: number
}

export type Eleve = {
  id: string
  prenom: string
  nom: string
  telephone: string
  email: string
  /** Format AAAA-MM-JJ */
  dateNaissance: string
  categorie: "B" | "AAC" | "A2"
  boite: Boite
  /** Format AAAA-MM-JJ */
  dateInscription: string
  statut: StatutEleve
  forfait: Forfait
  /**
   * Heures décomptées avant la période couverte par les données d'exemple.
   * Le compteur réel s'obtient en y ajoutant les leçons décomptées.
   */
  heuresAvantHistorique: number
  soldeDu: number
  moniteurReferentId: string
  competences: Record<CompetenceId, Niveau>
  documentsManquants: string[]
}

/** F-32 : statuts possibles d'une leçon */
export type StatutLecon =
  | "planifiee"
  | "effectuee"
  | "absence"
  | "annulation_tardive"
  | "annulee"

export type Lecon = {
  id: string
  eleveId: string
  moniteurId: string
  vehiculeId: string
  /** Date et heure locales de début, format AAAA-MM-JJTHH:MM */
  debut: string
  dureeMin: number
  statut: StatutLecon
  lieuRdv: string
  /** Date de la réservation */
  reserveeLe: string
  deplacements: number
  commentaire?: string
  /** Compétences à travailler, proposées au moniteur */
  aTravailler?: string[]
  /** Présence confirmée par l'élève (date) */
  confirmeeLe?: string
}

export type Indisponibilite = {
  id: string
  moniteurId: string
  debut: string
  dureeMin: number
  motif: string
}

export type CreneauLibere = {
  id: string
  moniteurId: string
  vehiculeId: string
  debut: string
  dureeMin: number
  elevesNotifies: number
}

// --- Prédiction (modèle M2 : réussite à l'examen) -------------------------

export type FacteurPreparation = { sens: "+" | "-"; texte: string }

export type ScorePreparation = {
  eleveId: string
  score: number
  heuresRestantesEstimees: number
  facteurs: FacteurPreparation[]
}

export type DeriveDonnees = "faible" | "modérée" | "élevée"

export type ModeleML = {
  code: "M2"
  nom: string
  valeur: string
  metrique: string
  /** Position de la barre, 0–100 */
  jauge: number
  couleur: string
  seuil: string
  version: string
  entraineLe: string
  detail: string
  derive: DeriveDonnees
  enService: boolean
}

export type Parametres = {
  nomAutoEcole: string
  delaiAnnulationHeures: number
  moduleMLActif: boolean
  afficherEstimationEleve: boolean
}
