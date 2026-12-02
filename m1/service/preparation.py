"""Calcul du score « réussite à l'examen » (modèle M2) à partir des données de l'application.

Le modèle a été entraîné sur le jeu Kaggle *Driver's License Test Scores* (scores sur 100).
L'application, elle, note cinq compétences sur une échelle de 1 à 4 (F-34). Ce module fait
le pont, avec une correspondance explicite et documentée (voir CORRESPONDANCE) :

- niveau 1 à 4 → 10e, 35e, 65e et 90e percentile de la variable dans le jeu d'entraînement
  (on reste ainsi dans la plage de valeurs que le modèle connaît) ;
- formation : heures de conduite effectuées (< 10 h : aucune, 10 à 19 h : basique, ≥ 20 h : avancée) ;
- code : (40 − fautes) / 40 × 100 si l'examen du code est réussi, sinon la moyenne du jeu (70,6) ;
- réflexes : non mesurés par l'application → niveau moyen.

Ce pont est une hypothèse à valider : dès que l'application aura accumulé des résultats d'examen
réels (table « Examen »), le modèle devra être réentraîné directement sur ses propres données.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

DOSSIER_MODELES = Path(__file__).resolve().parent.parent / "modeles"
FICHIER_MODELE = DOSSIER_MODELES / "m2_reussite_examen_v1.0.0.joblib"
FICHE_MODELE = DOSSIER_MODELES / "m2_reussite_examen_v1.0.0.json"
DONNEES = Path(__file__).resolve().parent.parent / "donnees" / "Drivers License Data.csv"
NOMS_KAGGLE = {
    "Signals": "clignotants", "Yield": "priorites", "Speed Control": "vitesse", "Night Drive": "conduite_nuit",
    "Road Signs": "panneaux", "Steer Control": "volant", "Mirror Usage": "retroviseurs", "Confidence": "assurance",
    "Parking": "stationnement",
}
#: Percentile visé pour chaque niveau de compétence (1 à 4)
PERCENTILES = {1: 0.10, 2: 0.35, 3: 0.65, 4: 0.90}

#: Variable du modèle → compétence de l'application (c1 à c5)
CORRESPONDANCE = {
    "volant": "c1",  # Maîtriser le véhicule
    "vitesse": "c1",
    "clignotants": "c2",  # Appréhender la route
    "priorites": "c2",
    "panneaux": "c2",
    "stationnement": "c3",  # Manœuvres
    "retroviseurs": "c3",
    "conduite_nuit": "c4",  # Circuler dans des conditions difficiles
    "assurance": "c5",  # Conduite autonome
}

LIBELLES = {
    "c1": "Maîtrise du véhicule",
    "c2": "Lecture de la route",
    "c3": "Manœuvres",
    "c4": "Conditions difficiles",
    "c5": "Conduite autonome",
    "code": "Code de la route",
    "formation_niveau": "Heures de formation",
    "reflexes_niveau": "Réflexes",
}

SCORE_CODE_MOYEN = 70.6


@dataclass
class DonneesEleve:
    eleve_id: str
    competences: dict[str, int]  # {"c1": 1..4, …}
    heures_effectuees: float
    fautes_code: int | None = None  # examen du code réussi : nombre de fautes (sur 40)
    code_reussi: bool = False


def table_scores() -> dict[str, dict[int, float]]:
    """Score (sur 100) correspondant à chaque niveau, variable par variable, d'après le jeu d'entraînement."""
    d = pd.read_csv(DONNEES, keep_default_na=False, na_values=[""]).rename(columns=NOMS_KAGGLE)
    return {var: {n: float(d[var].quantile(q)) for n, q in PERCENTILES.items()} for var in CORRESPONDANCE}


def niveau_formation(heures: float) -> int:
    return 0 if heures < 10 else 1 if heures < 20 else 2


class ModelePreparation:
    def __init__(self) -> None:
        self.pipeline = joblib.load(FICHIER_MODELE)
        self.variables: list[str] = list(self.pipeline.feature_names_in_)
        self.fiche = json.loads(FICHE_MODELE.read_text(encoding="utf-8"))
        echelle = self.pipeline.named_steps["normalisation"]
        self._moyennes = pd.Series(echelle.mean_, index=self.variables)
        self._ecarts = pd.Series(echelle.scale_, index=self.variables)
        self._coefs = pd.Series(self.pipeline.named_steps["modele"].coef_[0], index=self.variables)
        self._table = table_scores()

    @property
    def version(self) -> str:
        return self.fiche["version"]

    def variables_de(self, e: DonneesEleve) -> dict[str, float]:
        ligne = {
            var: self._table[var][min(4, max(1, int(e.competences.get(comp, 1))))] for var, comp in CORRESPONDANCE.items()
        }
        if e.code_reussi:
            ligne["code"] = (40 - e.fautes_code) / 40 * 100 if e.fautes_code is not None else 85.0
        else:
            ligne["code"] = SCORE_CODE_MOYEN
        ligne["formation_niveau"] = niveau_formation(e.heures_effectuees)
        ligne["reflexes_niveau"] = 1
        return ligne

    def predire(self, eleves: list[DonneesEleve]) -> list[dict]:
        if not eleves:
            return []
        X = pd.DataFrame([self.variables_de(e) for e in eleves])[self.variables]
        probas = self.pipeline.predict_proba(X)[:, 1]
        resultats = []
        for e, (_, ligne), p in zip(eleves, X.iterrows(), probas):
            resultats.append(
                {
                    "eleve_id": e.eleve_id,
                    "score": int(round(p * 100)),
                    "heures_restantes_estimees": self._heures_restantes(e),
                    "facteurs": self._facteurs(ligne),
                }
            )
        return resultats

    def _facteurs(self, ligne: pd.Series) -> list[dict]:
        """Trois facteurs les plus influents (contribution linéaire au logit), regroupés par compétence."""
        contributions = self._coefs * (ligne - self._moyennes) / self._ecarts
        groupes: dict[str, float] = {}
        for var, valeur in contributions.items():
            cle = CORRESPONDANCE.get(var, var)
            groupes[cle] = groupes.get(cle, 0.0) + float(valeur)
        tries = sorted(groupes.items(), key=lambda kv: abs(kv[1]), reverse=True)[:3]
        return [
            {"sens": "+" if v > 0 else "-", "texte": f"{LIBELLES[cle]} : {'atout' if v > 0 else 'à renforcer'}"}
            for cle, v in tries
            if abs(v) > 0.05
        ]

    @staticmethod
    def _heures_restantes(e: DonneesEleve) -> int:
        """Estimation simple : 2 h par niveau manquant pour atteindre 3/4 sur chaque compétence."""
        manque = sum(max(0, 3 - int(e.competences.get(c, 1))) for c in ("c1", "c2", "c3", "c4", "c5"))
        return int(2 * manque)


def auc_attendue(modele: ModelePreparation) -> float:
    return float(modele.fiche["metriques_test"]["AUC-ROC"])


if __name__ == "__main__":  # essai rapide : python preparation.py
    m = ModelePreparation()
    essai = [
        DonneesEleve("debutant", {"c1": 2, "c2": 1, "c3": 1, "c4": 1, "c5": 1}, heures_effectuees=4),
        DonneesEleve("avance", {"c1": 4, "c2": 4, "c3": 3, "c4": 3, "c5": 3}, heures_effectuees=24, fautes_code=3, code_reussi=True),
    ]
    for r in m.predire(essai):
        print(r)
    print("probabilités monotones :", np.all(np.diff([r["score"] for r in m.predire(essai)]) >= 0))
