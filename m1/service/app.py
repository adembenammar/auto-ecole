"""Service ML de l'auto-école (FastAPI).

Lancement (depuis la racine du projet) :  npm run ml
  équivaut à : m1/.venv/Scripts/python -m uvicorn app:app --app-dir m1/service --port 8000

Routes :
  GET  /sante       version du modèle, connexion à la base
  POST /predire     calcule des scores pour des élèves fournis dans la requête (sans base)
  POST /recalculer  lit les élèves en base, calcule leurs scores et les écrit dans ScorePreparation

Les routes d'écriture exigent l'en-tête « X-Cle-Service » égal à ML_CLE (fichier .env du projet).
"""

from __future__ import annotations

import hmac
import os
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from psycopg.types.json import Jsonb
from pydantic import BaseModel, Field

from preparation import DonneesEleve, ModelePreparation

RACINE = Path(__file__).resolve().parents[2]
load_dotenv(RACINE / ".env")

modele: ModelePreparation | None = None


@asynccontextmanager
async def cycle_de_vie(_app: FastAPI):
    global modele
    modele = ModelePreparation()
    yield


app = FastAPI(title="Auto-école · service ML", version="1.0.0", lifespan=cycle_de_vie)


def url_base() -> str:
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise HTTPException(500, "DATABASE_URL manquante dans .env")
    return url


def verifier_cle(x_cle_service: str | None = Header(default=None)) -> None:
    attendue = os.environ.get("ML_CLE", "")
    if not attendue or not x_cle_service or not hmac.compare_digest(x_cle_service, attendue):
        raise HTTPException(401, "Clé de service invalide")


# --- Schémas -----------------------------------------------------------------


class EntreeEleve(BaseModel):
    eleve_id: str
    competences: dict[str, int] = Field(description="Niveaux 1 à 4 : {'c1': 3, …}")
    heures_effectuees: float = 0
    fautes_code: int | None = None
    code_reussi: bool = False


class Facteur(BaseModel):
    sens: str
    texte: str


class SortieEleve(BaseModel):
    eleve_id: str
    score: int
    heures_restantes_estimees: int
    facteurs: list[Facteur]


# --- Routes ----------------------------------------------------------------------


@app.get("/sante")
def sante() -> dict:
    base = "ok"
    try:
        with psycopg.connect(url_base(), connect_timeout=3) as cx:
            cx.execute("select 1")
    except Exception as e:  # noqa: BLE001 - simple diagnostic
        base = f"erreur : {type(e).__name__}"
    return {"modele": "M2 réussite à l'examen", "version": modele.version, "base": base}


@app.post("/predire", response_model=list[SortieEleve], dependencies=[Depends(verifier_cle)])
def predire(eleves: list[EntreeEleve]) -> list[dict]:
    return modele.predire([DonneesEleve(**e.model_dump()) for e in eleves])


REQUETE_ELEVES = """
select e.id,
       e."heuresAvantHistorique"
         + coalesce((select sum(l."dureeMin") from "Lecon" l
                     where l."eleveId" = e.id
                       and l.statut in ('effectuee', 'absence', 'annulation_tardive')), 0) / 60.0 as heures,
       coalesce((select json_object_agg(n."competenceId", n.niveau) from "NiveauCompetence" n
                 where n."eleveId" = e.id), '{}'::json) as competences,
       (select x.note from "Examen" x
         where x."eleveId" = e.id and x.type = 'code' and x.resultat = 'reussi'
         order by x.date desc limit 1) as fautes_code,
       exists(select 1 from "Examen" x
               where x."eleveId" = e.id and x.type = 'code' and x.resultat = 'reussi') as code_reussi
from "Eleve" e
where e.statut in ('en_formation', 'attente_examen')
"""


@app.post("/recalculer", dependencies=[Depends(verifier_cle)])
def recalculer() -> dict:
    with psycopg.connect(url_base()) as cx:
        lignes = cx.execute(REQUETE_ELEVES).fetchall()
        eleves = [
            DonneesEleve(
                eleve_id=i,
                competences={k: int(v) for k, v in (comp or {}).items()},
                heures_effectuees=float(h or 0),
                fautes_code=fautes,
                code_reussi=bool(reussi),
            )
            for i, h, comp, fautes, reussi in lignes
        ]
        resultats = modele.predire(eleves)
        with cx.transaction():
            for r in resultats:
                cx.execute(
                    """
                    insert into "ScorePreparation" ("eleveId", score, "heuresRestantesEstimees", facteurs)
                    values (%s, %s, %s, %s)
                    on conflict ("eleveId") do update
                      set score = excluded.score,
                          "heuresRestantesEstimees" = excluded."heuresRestantesEstimees",
                          facteurs = excluded.facteurs
                    """,
                    (r["eleve_id"], r["score"], r["heures_restantes_estimees"], Jsonb(r["facteurs"])),
                )
    return {"eleves": len(resultats), "version": modele.version, "calcule_le": date.today().isoformat()}
