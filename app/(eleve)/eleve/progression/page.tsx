import type { Metadata } from "next"
import { Check, Flag } from "lucide-react"

import { Apparition } from "@/components/animations"
import { BadgesEleve } from "@/components/badges-eleve"
import { AnneauHeures } from "@/components/graphiques/anneau-heures"
import { BarresCompetences } from "@/components/graphiques/graphiques-gestion"
import { EnTetePage } from "@/components/ui-maison"
import { exigerSession } from "@/lib/auth"
import { badgesEleve, getEspaceEleve } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

import { BarreCompetence } from "../barre-competence"

export const metadata: Metadata = { title: "Ma progression" }

const NIVEAUX = ["Découverte", "En cours", "Presque acquis", "Acquis"]
const COURTS: Record<string, string> = { c1: "Véhicule", c2: "Route", c3: "Manœuvres", c4: "Difficultés", c5: "Autonomie" }

export default async function Progression() {
  const { eleve, heures, competences, preparation, parametres } = await getEspaceEleve((await exigerSession(["eleve"])).eleveId!)
  const etapes = [
    { titre: "Inscription", fait: true, detail: "Dossier complet" },
    { titre: "5 premières heures", fait: heures.effectuees >= 5, detail: "Maîtrise du véhicule" },
    { titre: "Mi-parcours", fait: heures.effectuees >= heures.incluses / 2, detail: `${Math.round(heures.incluses / 2)} h effectuées` },
    { titre: "Examen blanc", fait: false, detail: "Avec ton moniteur" },
    { titre: "Examen", fait: false, detail: "Date décidée par ton moniteur" },
  ]
  const enCours = etapes.findIndex((e) => !e.fait)

  return (
    <>
      <EnTetePage titre="Ma progression" sousTitre="Tes compétences sur l'échelle officielle à 4 niveaux" />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="t-radar" className="flex flex-col gap-2 rounded-carte border border-border bg-surface p-6 shadow-carte">
          <h2 id="t-radar" className="text-lg font-extrabold">
            Vue d&apos;ensemble
          </h2>
          <span className="text-[13px] text-muted-foreground">Ton niveau sur 4 pour chaque compétence</span>
          <BarresCompetences
            donnees={competences.map((c) => ({ competence: COURTS[c.id], niveau: eleve.competences[c.id] }))}
          />
        </section>
        <section aria-labelledby="t-detail" className="flex flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte">
          <h2 id="t-detail" className="text-lg font-extrabold">
            Détail par compétence
          </h2>
          {competences.map((c, i) => (
            <div key={c.id} className="flex flex-col gap-1">
              <BarreCompetence libelle={c.libelle} niveau={eleve.competences[c.id]} delai={i * 0.08} />
              <span className="text-xs text-muted-foreground">{NIVEAUX[eleve.competences[c.id] - 1]}</span>
            </div>
          ))}
        </section>
      </div>

      <section aria-labelledby="t-badges" className="flex flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte">
        <h2 id="t-badges" className="text-lg font-extrabold">
          Mes badges
        </h2>
        <BadgesEleve badges={badgesEleve(eleve, heures.effectuees)} />
      </section>

      <section aria-labelledby="t-etapes" className="flex flex-col gap-6 rounded-carte border border-border bg-surface p-6 shadow-carte">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="t-etapes" className="text-lg font-extrabold">
            Ton parcours
          </h2>
          {parametres.afficherEstimationEleve && preparation && (
            <span className="inline-flex items-center gap-2 rounded-full bg-doux-vert px-3 py-1.5 text-sm font-extrabold text-doux-vert-texte">
              <Flag aria-hidden="true" className="size-4" /> Environ {preparation.heuresRestantesEstimees} h avant l&apos;examen (estimation)
            </span>
          )}
        </div>
        <ol className="grid gap-6 md:grid-cols-5">
          {etapes.map((e, i) => (
            <Apparition key={e.titre} delai={i * 0.1} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
              {i < etapes.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-12 bottom-[-24px] start-6 w-0.5 md:top-6 md:start-1/2 md:bottom-auto md:h-0.5 md:w-full",
                    e.fait ? "bg-menthe" : "bg-ligne-forte"
                  )}
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-surface text-base font-extrabold",
                  e.fait ? "bg-menthe text-nuit" : i === enCours ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                )}
              >
                {e.fait ? <Check aria-hidden="true" className="size-5" strokeWidth={3} /> : i + 1}
                {i === enCours && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-primary/30" />}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-extrabold">{e.titre}</span>
                <span className="text-xs text-muted-foreground">
                  {e.fait ? "Terminé · " : i === enCours ? "En cours · " : ""}
                  {e.detail}
                </span>
              </span>
            </Apparition>
          ))}
        </ol>
      </section>

      <section aria-labelledby="t-heures" className="flex flex-wrap items-center gap-6 rounded-carte border border-border bg-surface p-6 shadow-carte">
        <AnneauHeures {...heures} />
        <div className="flex flex-col gap-1">
          <h2 id="t-heures" className="text-lg font-extrabold">
            {heures.effectuees} h sur {heures.incluses} h
          </h2>
          <span className="text-sm text-muted-foreground">
            {heures.planifiees} h planifiées · {heures.restantes} h encore disponibles sur ton forfait
          </span>
        </div>
      </section>
    </>
  )
}
