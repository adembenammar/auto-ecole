// Scores de préparation d'exemple (M2), insérés par prisma/seed.ts. Le service ML
// (m1/service) les remplace par les vrais scores dès le premier recalcul.
import type { ModeleML, ScorePreparation } from "@/lib/types"

/** M2 – Préparation à l'examen et heures restantes estimées */
export const scoresPreparation: ScorePreparation[] = [
  {
    eleveId: "yanis-haddad",
    score: 58,
    heuresRestantesEstimees: 7,
    facteurs: [
      { sens: "-", texte: "Manœuvres encore au niveau 2 sur 4" },
      { sens: "-", texte: "Insertion sur voie rapide peu travaillée" },
      { sens: "+", texte: "Progression régulière sur les 5 dernières leçons" },
    ],
  },
  { eleveId: "nour-amrani", score: 84, heuresRestantesEstimees: 1, facteurs: [{ sens: "+", texte: "Toutes les compétences au niveau 3 ou plus" }, { sens: "+", texte: "Examen blanc réussi" }] },
  { eleveId: "hugo-lefevre", score: 21, heuresRestantesEstimees: 17, facteurs: [{ sens: "-", texte: "Démarrage en côte non acquis" }, { sens: "-", texte: "Peu d'heures effectuées" }] },
  { eleveId: "thomas-girard", score: 49, heuresRestantesEstimees: 8, facteurs: [{ sens: "-", texte: "Voie rapide peu travaillée" }, { sens: "+", texte: "Bonne maîtrise du véhicule" }] },
  { eleveId: "lucas-petit", score: 76, heuresRestantesEstimees: 2, facteurs: [{ sens: "+", texte: "Conduite autonome au niveau 3" }] },
  { eleveId: "amira-khelifi", score: 62, heuresRestantesEstimees: 5, facteurs: [{ sens: "+", texte: "Progression régulière" }] },
  { eleveId: "adam-bouzid", score: 55, heuresRestantesEstimees: 6, facteurs: [{ sens: "-", texte: "Conditions difficiles au niveau 2" }] },
  { eleveId: "lina-rousseau", score: 47, heuresRestantesEstimees: 8, facteurs: [{ sens: "-", texte: "Manœuvres au niveau 2" }] },
  { eleveId: "sarah-mansour", score: 34, heuresRestantesEstimees: 12, facteurs: [{ sens: "-", texte: "Conduite autonome au niveau 1" }] },
  { eleveId: "chloe-martin", score: 41, heuresRestantesEstimees: 10, facteurs: [{ sens: "-", texte: "Manœuvres au niveau 2" }] },
  { eleveId: "mehdi-rahmani", score: 30, heuresRestantesEstimees: 12, facteurs: [{ sens: "-", texte: "Longue interruption" }] },
  { eleveId: "ines-ben-salah", score: 18, heuresRestantesEstimees: 15, facteurs: [{ sens: "-", texte: "Peu d'heures effectuées" }] },
]

/** F-78 – Fiche du modèle : complétée par prisma/seed.ts avec les métriques du notebook */
export const modeles: ModeleML[] = [
  { code: "M2", nom: "Réussite à l’examen", valeur: "0,88", metrique: "AUC-ROC", jauge: 88, couleur: "var(--corail)", seuil: "AUC-ROC ≥ 0,75", version: "1.0.0", entraineLe: "5 nov.", detail: "Régression logistique", derive: "faible", enService: true },
]
