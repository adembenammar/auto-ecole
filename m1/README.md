# Module ML – Prédiction de la réussite à l'examen

Modèle **M2** du cahier des charges : *« Cet élève réussira-t-il s'il passe l'examen maintenant ? »*

## Contenu

| Élément | Rôle |
|---|---|
| `donnees/Drivers License Data.csv` | Jeu de données *Driver's License Test Scores Data* (Kaggle, simulé) : 500 candidats |
| `prediction_reussite_examen.ipynb` | Notebook complet : exploration, modèles, évaluation, SHAP, équité |
| `modeles/m2_reussite_examen_v1.0.0.joblib` | Modèle entraîné (régression logistique) |
| `modeles/m2_reussite_examen_v1.0.0.json` | Fiche du modèle : version, variables, métriques, équité |
| `requirements.txt` | Bibliothèques Python nécessaires |

## Résultats (jeu de test, 100 candidats)

| Modèle | AUC-ROC | Exactitude | Rappel | Brier |
|---|---|---|---|---|
| Règle simple (moyenne ≥ 48,5) | 0,877 | 0,79 | 0,90 | 0,189 |
| **Régression logistique (retenue)** | **0,885** | **0,81** | 0,88 | **0,138** |
| LightGBM | 0,858 | 0,77 | 0,86 | 0,151 |

Seuil de mise en service (AUC-ROC ≥ 0,75) atteint. Le genre, l'origine et l'âge ne sont pas utilisés par le modèle ;
l'écart d'exactitude entre groupes reste inférieur à 7 points (validation croisée sur les 500 candidats).

## Lancer le notebook

```bash
cd m1
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pip install jupyterlab
.venv\Scripts\jupyter lab prediction_reussite_examen.ipynb
```

Le notebook peut aussi s'ouvrir directement dans VS Code (extension Jupyter), en choisissant l'environnement `m1/.venv`.
