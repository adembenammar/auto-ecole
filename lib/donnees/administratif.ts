// Données d'exemple des écrans de gestion (moniteurs, véhicules, paiements,
// documents, messages, statistiques). Elles viendront de la base plus tard.

export type FicheMoniteur = {
  moniteurId: string
  telephone: string
  email: string
  depuis: string
  tauxReussite: number
  /** Disponibilités récurrentes : jour (0 = lundi) → plages horaires */
  disponibilites: Record<number, [number, number][]>
}

export const fichesMoniteurs: FicheMoniteur[] = [
  {
    moniteurId: "m-karim",
    telephone: "06 11 22 33 44",
    email: "karim.m@auto-ecole.fr",
    depuis: "2019-09-02",
    tauxReussite: 74,
    disponibilites: { 0: [[8, 12], [13, 18]], 1: [[8, 12], [13, 18]], 2: [[8, 12]], 3: [[8, 12], [13, 18]], 4: [[8, 12], [13, 18]], 5: [[8, 13]] },
  },
  {
    moniteurId: "m-leila",
    telephone: "06 22 33 44 55",
    email: "leila.t@auto-ecole.fr",
    depuis: "2021-03-15",
    tauxReussite: 71,
    disponibilites: { 0: [[9, 12], [13, 17]], 1: [[9, 12], [13, 17]], 2: [[9, 12], [13, 17]], 3: [[13, 18]], 4: [[9, 12], [13, 17]] },
  },
  {
    moniteurId: "m-marc",
    telephone: "06 33 44 55 66",
    email: "marc.d@auto-ecole.fr",
    depuis: "2016-01-04",
    tauxReussite: 79,
    disponibilites: { 0: [[8, 12], [14, 18]], 1: [[8, 12], [14, 18]], 3: [[8, 12], [14, 18]], 4: [[8, 12], [14, 18]], 5: [[8, 13]] },
  },
]

export type FicheVehicule = {
  vehiculeId: string
  annee: number
  kilometrage: number
  prochaineRevisionKm: number
  controleTechnique: string
  assurance: string
  heuresSemaine: number
  etat: "disponible" | "en_revision"
}

export const fichesVehicules: FicheVehicule[] = [
  { vehiculeId: "v-clio2", annee: 2021, kilometrage: 68_420, prochaineRevisionKm: 70_000, controleTechnique: "2026-11-03", assurance: "2027-02-28", heuresSemaine: 29, etat: "disponible" },
  { vehiculeId: "v-208", annee: 2023, kilometrage: 31_870, prochaineRevisionKm: 45_000, controleTechnique: "2027-05-12", assurance: "2027-02-28", heuresSemaine: 24, etat: "disponible" },
  { vehiculeId: "v-polo", annee: 2019, kilometrage: 112_300, prochaineRevisionKm: 112_000, controleTechnique: "2026-12-18", assurance: "2027-02-28", heuresSemaine: 21, etat: "en_revision" },
]

export type ModePaiement = "carte" | "virement" | "especes" | "cheque"

export type Paiement = {
  id: string
  eleveId: string
  date: string
  montant: number
  mode: ModePaiement
  objet: string
}

export const paiements: Paiement[] = [
  { id: "p-01", eleveId: "thomas-girard", date: "2026-10-15", montant: 260, mode: "carte", objet: "Solde forfait 25 h" },
  { id: "p-02", eleveId: "lucas-petit", date: "2026-10-14", montant: 120, mode: "virement", objet: "2 heures supplémentaires" },
  { id: "p-03", eleveId: "amira-khelifi", date: "2026-10-12", montant: 400, mode: "carte", objet: "Échéance 3/3" },
  { id: "p-04", eleveId: "yanis-haddad", date: "2026-10-04", montant: 400, mode: "cheque", objet: "Échéance 2/3" },
  { id: "p-05", eleveId: "chloe-martin", date: "2026-10-02", montant: 350, mode: "especes", objet: "Échéance 2/3" },
  { id: "p-06", eleveId: "hugo-lefevre", date: "2026-09-30", montant: 575, mode: "virement", objet: "Acompte inscription" },
  { id: "p-07", eleveId: "sarah-mansour", date: "2026-09-28", montant: 400, mode: "carte", objet: "Échéance 2/3" },
  { id: "p-08", eleveId: "yanis-haddad", date: "2026-09-04", montant: 630, mode: "carte", objet: "Acompte inscription" },
]

export const MODES_PAIEMENT: Record<ModePaiement, string> = {
  carte: "Carte",
  virement: "Virement",
  especes: "Espèces",
  cheque: "Chèque",
}

/** Chiffre d'affaires encaissé par mois (€) */
export const chiffreAffairesParMois = [
  { mois: "Mai", montant: 18_400 },
  { mois: "Juin", montant: 21_900 },
  { mois: "Juil.", montant: 24_600 },
  { mois: "Août", montant: 16_200 },
  { mois: "Sept.", montant: 23_800 },
  { mois: "Oct.", montant: 14_350 },
]

/** Taux de réussite des élèves présentés (%) */
export const reussiteParMois = [
  { mois: "Mai", taux: 61 },
  { mois: "Juin", taux: 64 },
  { mois: "Juil.", taux: 63 },
  { mois: "Août", taux: 66 },
  { mois: "Sept.", taux: 69 },
  { mois: "Oct.", taux: 72 },
]

export type StatutDocument = "valide" | "a_verifier" | "manquant"

export const DOCUMENTS_REQUIS = [
  "Pièce d'identité",
  "Justificatif de domicile",
  "Photo d'identité (ANTS)",
  "Attestation ASSR 2",
  "Attestation de recensement / JDC",
  "Livret d'apprentissage",
]

/** Statut des documents de l'élève d'exemple (Yanis) */
export const documentsEleve: { nom: string; statut: StatutDocument; date?: string }[] = [
  { nom: "Pièce d'identité", statut: "valide", date: "2026-06-03" },
  { nom: "Justificatif de domicile", statut: "valide", date: "2026-06-03" },
  { nom: "Photo d'identité (ANTS)", statut: "valide", date: "2026-06-05" },
  { nom: "Attestation ASSR 2", statut: "manquant" },
  { nom: "Attestation de recensement / JDC", statut: "a_verifier", date: "2026-10-10" },
  { nom: "Livret d'apprentissage", statut: "valide", date: "2026-06-12" },
]

export type ModeleMessage = {
  id: string
  nom: string
  canal: "email" | "sms" | "notification"
  moment: string
  texte: string
  actif: boolean
}

export const modelesMessages: ModeleMessage[] = [
  { id: "mm-1", nom: "Rappel de leçon (veille)", canal: "email", moment: "J-1 à 18:00", texte: "Bonjour {prénom}, votre leçon avec {moniteur} est demain à {heure}. RDV : {lieu}.", actif: true },
  { id: "mm-2", nom: "Rappel de leçon (2 h avant)", canal: "sms", moment: "H-2", texte: "{prénom}, leçon à {heure} avec {moniteur}. Répondez ANNULER pour libérer le créneau.", actif: true },
  { id: "mm-3", nom: "Rappel supplémentaire (risque élevé)", canal: "sms", moment: "J-2, si risque ≥ seuil", texte: "{prénom}, on compte sur vous {jour} à {heure}. Un empêchement ? Prévenez-nous.", actif: true },
  { id: "mm-4", nom: "Créneau libéré (liste d'attente)", canal: "notification", moment: "Immédiat", texte: "Un créneau s'est libéré {jour} à {heure}. Réservez-le avant les autres !", actif: true },
  { id: "mm-5", nom: "Relance élève inactif", canal: "email", moment: "Après 14 jours sans leçon", texte: "Bonjour {prénom}, cela fait un moment ! Voici les prochains créneaux disponibles.", actif: false },
  { id: "mm-6", nom: "Relance de paiement", canal: "email", moment: "Échéance + 7 jours", texte: "Bonjour {prénom}, un solde de {montant} reste à régler.", actif: true },
]

export type Envoi = {
  id: string
  date: string
  eleveId: string
  modele: string
  canal: ModeleMessage["canal"]
  statut: "ouvert" | "envoye" | "echec" | "local"
}

export const journalEnvois: Envoi[] = [
  { id: "e-1", date: "2026-10-16T08:00", eleveId: "thomas-girard", modele: "Rappel de leçon (2 h avant)", canal: "sms", statut: "envoye" },
  { id: "e-2", date: "2026-10-16T07:00", eleveId: "yanis-haddad", modele: "Rappel de leçon (2 h avant)", canal: "sms", statut: "envoye" },
  { id: "e-3", date: "2026-10-16T06:30", eleveId: "ines-ben-salah", modele: "Rappel supplémentaire (risque élevé)", canal: "sms", statut: "ouvert" },
  { id: "e-4", date: "2026-10-15T18:00", eleveId: "yanis-haddad", modele: "Rappel de leçon (veille)", canal: "email", statut: "envoye" },
  { id: "e-5", date: "2026-10-15T18:00", eleveId: "lucas-petit", modele: "Rappel de leçon (veille)", canal: "email", statut: "ouvert" },
  { id: "e-6", date: "2026-10-15T14:12", eleveId: "hugo-lefevre", modele: "Créneau libéré (liste d'attente)", canal: "notification", statut: "ouvert" },
  { id: "e-7", date: "2026-10-15T09:00", eleveId: "mehdi-rahmani", modele: "Relance de paiement", canal: "email", statut: "echec" },
  { id: "e-8", date: "2026-10-14T18:00", eleveId: "sarah-mansour", modele: "Rappel de leçon (veille)", canal: "email", statut: "ouvert" },
]
