"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CalendarClock, Search } from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { BoutonProposerExamen } from "@/components/boutons-actions"
import { EtatVide } from "@/components/etat-vide"
import { PastillePreparation } from "@/components/pastilles"
import { dateCourte, heure } from "@/lib/dates"
import type { getElevesMoniteur } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

type Liste = Awaited<ReturnType<typeof getElevesMoniteur>>
type Tri = "preparation" | "heures" | "nom"

const COMPETENCES = [
  ["c1", "Véhicule"],
  ["c2", "Route"],
  ["c3", "Manœuvres"],
  ["c4", "Difficile"],
  ["c5", "Autonomie"],
] as const

export function ListeEleves({ liste }: { liste: Liste }) {
  const [recherche, setRecherche] = useState("")
  const [tri, setTri] = useState<Tri>("preparation")

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    return liste
      .filter((x) => `${x.eleve.prenom} ${x.eleve.nom}`.toLowerCase().includes(q))
      .sort((a, b) =>
        tri === "nom"
          ? a.eleve.nom.localeCompare(b.eleve.nom)
          : tri === "heures"
            ? b.heures.effectuees - a.heures.effectuees
            : (b.preparation?.score ?? 0) - (a.preparation?.score ?? 0)
      )
  }, [liste, recherche, tri])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-11 min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-input bg-surface px-3 shadow-carte focus-within:ring-3 focus-within:ring-ring/40 sm:flex-none">
          <Search aria-hidden="true" className="size-4.5 text-muted-foreground" />
          <span className="sr-only">Rechercher un élève</span>
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un élève…"
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>
        <div role="group" aria-label="Trier par" className="flex gap-1 rounded-xl bg-secondary p-1">
          {(
            [
              ["preparation", "Préparation"],
              ["heures", "Heures"],
              ["nom", "Nom"],
            ] as [Tri, string][]
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              aria-pressed={tri === v}
              onClick={() => setTri(v)}
              className={cn(
                "relative h-9 rounded-lg px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                tri === v ? "font-extrabold" : "font-semibold text-encre-2"
              )}
            >
              {tri === v && (
                <motion.span layoutId="tri-eleves" aria-hidden="true" className="absolute inset-0 rounded-lg bg-surface shadow-carte" />
              )}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
      </div>

      {filtres.length === 0 ? (
        <div className="rounded-carte border border-border bg-surface shadow-carte">
          <EtatVide illustration="recherche" titre="Aucun élève trouvé" texte="Vérifiez l'orthographe ou effacez la recherche." />
        </div>
      ) : (
        <motion.ul layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtres.map(({ eleve: e, heures, preparation, prochaine }) => {
              const pret = (preparation?.score ?? 0) >= 70
              return (
                <motion.li
                  key={e.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-4 rounded-carte border border-border bg-surface p-5 shadow-carte transition-shadow hover:shadow-carte-survol"
                >
                  <div className="flex items-center gap-3">
                    <AvatarInitiales prenom={e.prenom} nom={e.nom} taille="md" rond />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="font-extrabold">
                        {e.prenom} {e.nom}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Permis {e.categorie} · {e.boite}
                      </span>
                    </div>
                    {preparation && (
                      <PastillePreparation
                        score={preparation.score}
                        facteurs={preparation.facteurs.map((f) => `${f.sens === "+" ? "Atout" : "À travailler"} : ${f.texte}`)}
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Heures</span>
                      <span className="text-muted-foreground">
                        {heures.effectuees} h / {heures.incluses} h
                      </span>
                    </div>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(heures.effectuees / heures.incluses) * 100}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-corail"
                      />
                    </div>
                  </div>

                  <div
                    className="grid grid-cols-5 gap-2"
                    role="img"
                    aria-label={`Compétences : ${COMPETENCES.map(([c, l]) => `${l} ${e.competences[c]} sur 4`).join(", ")}`}
                  >
                    {COMPETENCES.map(([c, l]) => (
                      <div key={c} className="flex flex-col items-center gap-1">
                        <div className="flex h-12 w-3 flex-col-reverse gap-0.5">
                          {[1, 2, 3, 4].map((n) => (
                            <span key={n} className={cn("flex-1 rounded-sm", n <= e.competences[c] ? "bg-primary" : "bg-muted")} />
                          ))}
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground">{l}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ligne pt-4">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-encre-2">
                      <CalendarClock aria-hidden="true" className="size-4 text-lien" />
                      {prochaine ? `${dateCourte(prochaine.debut)} · ${heure(prochaine.debut)}` : "Aucune leçon prévue"}
                    </span>
                    {pret && e.statut === "en_formation" && (
                      <BoutonProposerExamen
                        eleveId={e.id}
                        prenom={e.prenom}
                        className="h-9 rounded-lg bg-menthe px-3 font-extrabold text-nuit hover:bg-menthe/85"
                      />
                    )}
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  )
}
