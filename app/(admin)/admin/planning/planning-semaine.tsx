"use client"

import Link from "next/link"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Car, ChevronLeft, ChevronRight, Clock3, MapPin, TriangleAlert, UserRound } from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { BoutonRappelLecon } from "@/components/boutons-actions"
import { EtatVide } from "@/components/etat-vide"
import { Panneau, TitrePanneau } from "@/components/ui-maison"
import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ajouterJours, dateCourte, dateLongue, heure, heureNum, jour, jourSemaine, numeroJour, plageHoraire } from "@/lib/dates"
import type { getPlanningSemaine } from "@/lib/donnees/requetes"
import { STATUT_LECON } from "@/lib/libelles"
import { cn } from "@/lib/utils"

import { DeplacerLecon, NouvelleLecon } from "./dialogues-lecon"

type Donnees = Awaited<ReturnType<typeof getPlanningSemaine>>
type Lecon = Donnees["lecons"][number]
type Vue = "jour" | "semaine" | "mois"
type Filtre = "moniteur" | "vehicule" | "global"

const HAUTEUR_HEURE = 64
const HACHURES =
  "bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_6px,var(--secondary)_6px,var(--secondary)_12px)]"
/** Pastille de couleur par moniteur (toujours accompagnée du nom). */
const TEINTES_MONITEUR = ["bg-primary", "bg-corail", "bg-menthe"]

const nomCourt = (p: { prenom: string; nom: string }) => `${p.prenom} ${p.nom.charAt(0)}.`

export function PlanningSemaine({
  donnees,
  moniteurFixe,
}: {
  donnees: Donnees
  /** Espace moniteur : planning limité à ce moniteur, sans filtres ni fiche élève */
  moniteurFixe?: string
}) {
  const { jours, horaires, moniteurs, vehicules, aujourdhui, maintenant } = donnees
  const [vue, setVue] = useState<Vue>("semaine")
  const [filtre, setFiltre] = useState<Filtre>("moniteur")
  const [moniteurId, setMoniteurId] = useState(moniteurFixe ?? moniteurs[0].id)
  const [vehiculeId, setVehiculeId] = useState(vehicules[0].id)
  const [decalage, setDecalage] = useState(0)
  const [jourChoisi, setJourChoisi] = useState(aujourdhui)
  const [ouverte, setOuverte] = useState<string | null>(null)
  // Date proposée à la création : le jour sélectionné, jamais dans le passé
  const jourChoisiPourCreation = jourChoisi >= aujourdhui ? jourChoisi : aujourdhui

  const teinteMoniteur = (id: string) =>
    TEINTES_MONITEUR[Math.max(0, moniteurs.findIndex((m) => m.id === id)) % TEINTES_MONITEUR.length]
  const garder = (l: { moniteurId: string; vehiculeId: string }) =>
    filtre === "global" || (filtre === "moniteur" ? l.moniteurId === moniteurId : l.vehiculeId === vehiculeId)

  const lundiSemaine = ajouterJours(jours[0], decalage * 7)
  const joursAffiches = Array.from({ length: 6 }, (_, i) => ajouterJours(lundiSemaine, i))
  const dansSemaineAffichee = (d: string) => joursAffiches.includes(jour(d))
  const lecons = donnees.lecons.filter((l) => garder(l) && dansSemaineAffichee(l.debut))
  const indispos = donnees.indisponibilites.filter(
    (i) => dansSemaineAffichee(i.debut) && (filtre === "global" || (filtre === "moniteur" && i.moniteurId === moniteurId))
  )
  const liberes = donnees.creneauxLiberes.filter((c) => garder(c) && dansSemaineAffichee(c.debut))
  const conflits = donnees.conflits.filter(
    (c) => (garder(c.lecon) || garder(c.avec)) && dansSemaineAffichee(c.lecon.debut)
  )
  const enConflit = new Set(donnees.conflits.flatMap((c) => [c.lecon.id, c.avec.id]))
  const leconOuverte = donnees.lecons.find((l) => l.id === ouverte)

  const lundiAffiche = lundiSemaine
  const samediAffiche = ajouterJours(lundiAffiche, 5)
  const sousTitre =
    filtre === "global"
      ? "Tous les moniteurs"
      : filtre === "moniteur"
        ? nomCourt(moniteurs.find((m) => m.id === moniteurId)!)
        : vehicules.find((v) => v.id === vehiculeId)!.modele

  const heures = Array.from({ length: horaires.fermeture - horaires.ouverture }, (_, i) => horaires.ouverture + i)
  const ligne = (debut: string) => 2 + Math.round(heureNum(debut) - horaires.ouverture)
  const span = (dureeMin: number) => Math.max(1, Math.round(dureeMin / 60))
  const offsetMaintenant = (heureNum(maintenant) - horaires.ouverture) * HAUTEUR_HEURE

  // Regroupe les leçons qui commencent au même créneau dans la même colonne
  function grouper(liste: Lecon[], colonne: (l: Lecon) => number) {
    const groupes = new Map<string, Lecon[]>()
    for (const l of liste) {
      const cle = `${colonne(l)}|${l.debut.slice(11)}`
      groupes.set(cle, [...(groupes.get(cle) ?? []), l])
    }
    return [...groupes.values()]
  }

  const moisLibelle = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${aujourdhui}T00:00:00Z`)
  )
  const titreVue =
    vue === "mois"
      ? moisLibelle.charAt(0).toUpperCase() + moisLibelle.slice(1)
      : vue === "jour"
        ? dateLongue(jourChoisi)
        : `Semaine du ${numeroJour(lundiAffiche)} au ${dateLongue(samediAffiche).replace(/^\S+ /, "")}`

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-extrabold tracking-tight sm:text-[32px]">Planning</h1>
          <span className="text-sm font-semibold text-muted-foreground">
            {titreVue} · {sousTitre}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div role="group" aria-label="Vue" className="relative flex gap-1 rounded-xl bg-secondary p-1">
            {(["jour", "semaine", "mois"] as Vue[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={vue === v}
                onClick={() => setVue(v)}
                className={cn(
                  "relative h-9 rounded-lg px-3.5 text-sm capitalize outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  vue === v ? "font-extrabold text-foreground" : "font-semibold text-encre-2 hover:text-foreground"
                )}
              >
                {vue === v && (
                  <motion.span
                    layoutId="vue-planning"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    className="absolute inset-0 rounded-lg bg-surface shadow-carte"
                  />
                )}
                <span className="relative">{v}</span>
              </button>
            ))}
          </div>
          {!moniteurFixe && (
          <label className="flex items-center gap-2 text-sm font-semibold">
            Afficher
            <select
              value={filtre}
              onChange={(e) => setFiltre(e.target.value as Filtre)}
              className="h-11 rounded-xl border border-input bg-surface px-2.5 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <option value="moniteur">Par moniteur</option>
              <option value="vehicule">Par véhicule</option>
              <option value="global">Global</option>
            </select>
          </label>
          )}
          {!moniteurFixe && (
            <NouvelleLecon
              eleves={donnees.eleves}
              moniteurs={moniteurs}
              jourDefaut={jourChoisiPourCreation}
              dureeDefaut={donnees.dureeLeconMin}
            />
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {conflits.map((c) => {
          const mienne = garder(c.lecon) ? c.lecon : c.avec
          const autre = mienne === c.lecon ? c.avec : c.lecon
          const quoi =
            c.type === "vehicule"
              ? `le véhicule ${mienne.vehicule.modele} est réservé deux fois`
              : c.type === "moniteur"
                ? `${nomCourt(mienne.moniteur)} a deux leçons en même temps`
                : `${nomCourt(mienne.eleve)} a deux leçons en même temps`
          return (
            <motion.div
              key={`${c.lecon.id}-${c.avec.id}`}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-carte border border-doux-rouge-ligne bg-doux-rouge px-5 py-3.5 text-sm text-doux-rouge-texte shadow-carte"
            >
              <motion.span
                animate={{ rotate: [0, -10, 10, -6, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 4 }}
                className="flex"
              >
                <TriangleAlert aria-hidden="true" className="size-5 shrink-0" />
              </motion.span>
              <span className="flex-[1_1_300px]">
                <strong>Conflit détecté :</strong> {quoi} {dateLongue(mienne.debut).toLowerCase()} à{" "}
                {heure(mienne.debut)} ({nomCourt(mienne.moniteur)} avec {nomCourt(mienne.eleve)},{" "}
                {nomCourt(autre.moniteur)} avec {nomCourt(autre.eleve)}).
              </span>
              <Button
                variant="outline"
                className="h-9 rounded-lg border-doux-rouge-ligne bg-surface px-3 font-bold text-doux-rouge-texte"
                onClick={() => setOuverte(mienne.id)}
              >
                Voir la leçon
              </Button>
            </motion.div>
          )
        })}
      </AnimatePresence>

      <div className="flex flex-wrap items-start gap-5">
        <section
          aria-label="Calendrier"
          className="min-w-0 flex-[999_1_640px] overflow-hidden rounded-carte border border-border bg-surface shadow-carte"
        >
          <div className="flex flex-wrap items-center gap-2 border-b border-ligne px-4 py-3">
            {vue === "semaine" && (
              <>
                <button
                  type="button"
                  aria-label="Semaine précédente"
                  onClick={() => setDecalage((d) => d - 1)}
                  className="flex size-9 items-center justify-center rounded-lg border border-border outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  aria-label="Semaine suivante"
                  onClick={() => setDecalage((d) => d + 1)}
                  className="flex size-9 items-center justify-center rounded-lg border border-border outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </button>
                {decalage !== 0 && (
                  <Button variant="ghost" className="h-9 rounded-lg px-3 font-bold text-lien" onClick={() => setDecalage(0)}>
                    Cette semaine
                  </Button>
                )}
              </>
            )}
            {vue === "jour" && (
              <div role="group" aria-label="Jour affiché" className="flex flex-wrap gap-1.5">
                {joursAffiches.map((j) => (
                  <button
                    key={j}
                    type="button"
                    aria-pressed={j === jourChoisi}
                    onClick={() => setJourChoisi(j)}
                    className={cn(
                      "h-9 rounded-lg px-3 text-sm font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                      j === jourChoisi ? "bg-primary text-white" : "text-encre-2 hover:bg-accent"
                    )}
                  >
                    {dateCourte(j).replace(/ \S+$/, "")}
                  </button>
                ))}
              </div>
            )}
            {vue === "mois" && <span className="text-sm font-bold text-encre-2">{titreVue}</span>}
            {(filtre === "global" || vue !== "semaine") && (
              <span className="ms-auto hidden items-center gap-3 text-xs font-semibold text-muted-foreground sm:flex">
                {moniteurs.map((m) => (
                  <span key={m.id} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={cn("size-2.5 rounded-full", teinteMoniteur(m.id))} />
                    {nomCourt(m)}
                  </span>
                ))}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${vue}-${decalage}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="overflow-x-auto"
            >
              {vue === "mois" ? (
                <VueMois
                  donnees={donnees}
                  teinte={teinteMoniteur}
                  onChoisir={(j) => {
                    setJourChoisi(j)
                    setVue("jour")
                  }}
                />
              ) : vue === "semaine" && (decalage < -4 || decalage > 8) ? (
                <EtatVide
                  illustration="route"
                  titre="Semaine hors de la période chargée"
                  texte="Le planning couvre les 4 semaines passées et les 8 semaines à venir."
                  action={
                    <Button variant="outline" className="h-10 rounded-xl font-bold" onClick={() => setDecalage(0)}>
                      Revenir à cette semaine
                    </Button>
                  }
                  className="py-16"
                />
              ) : (
                <GrilleHoraire
                  vue={vue}
                  colonnes={
                    vue === "semaine"
                      ? joursAffiches.map((j) => ({ cle: j, titre: dateCourte(j).replace(/ \S+$/, ""), aujourdhui: j === aujourdhui }))
                      : moniteurs.map((m) => ({ cle: m.id, titre: nomCourt(m), aujourdhui: jourChoisi === aujourdhui }))
                  }
                  heures={heures}
                  colonneDe={(l) =>
                    vue === "semaine" ? 2 + jourSemaine(l.debut) : 2 + moniteurs.findIndex((m) => m.id === l.moniteurId)
                  }
                  ligne={ligne}
                  span={span}
                  lecons={
                    vue === "semaine"
                      ? lecons
                      : donnees.lecons.filter(
                          (l) => jour(l.debut) === jourChoisi && (filtre !== "vehicule" || l.vehiculeId === vehiculeId)
                        )
                  }
                  indispos={vue === "semaine" ? indispos : donnees.indisponibilites.filter((i) => jour(i.debut) === jourChoisi)}
                  liberes={vue === "semaine" ? liberes : donnees.creneauxLiberes.filter((c) => jour(c.debut) === jourChoisi)}
                  samedi={(cle) => jourSemaine(vue === "semaine" ? cle : jourChoisi) === 5}
                  debutFermeture={2 + horaires.fermetureSamedi - horaires.ouverture}
                  offsetMaintenant={offsetMaintenant}
                  heureMaintenant={heure(maintenant)}
                  grouper={grouper}
                  enConflit={enConflit}
                  teinte={filtre === "global" || vue === "jour" ? teinteMoniteur : undefined}
                  teinteColonne={vue === "jour" ? teinteMoniteur : undefined}
                  onOuvrir={setOuverte}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <aside className="flex min-w-0 flex-[1_1_260px] flex-col gap-5">
          {filtre !== "global" && !moniteurFixe && (
            <Panneau aria-labelledby="t-filtre" className="flex flex-col gap-2.5 p-5">
              <TitrePanneau id="t-filtre" className="text-base sm:text-base">
                {filtre === "moniteur" ? "Moniteurs" : "Véhicules"}
              </TitrePanneau>
              {filtre === "moniteur" ? (
                <RadioGroup value={moniteurId} onValueChange={setMoniteurId} aria-labelledby="t-filtre" className="gap-1">
                  {moniteurs.map((m) => (
                    <Label
                      key={m.id}
                      htmlFor={`mon-${m.id}`}
                      className={cn(
                        "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-semibold transition-colors",
                        m.id === moniteurId ? "bg-accent" : "hover:bg-background"
                      )}
                    >
                      <RadioGroupItem id={`mon-${m.id}`} value={m.id} className="size-[18px]" />
                      <AvatarInitiales prenom={m.prenom} nom={m.nom} taille="sm" rond />
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                          <span className="whitespace-nowrap">{nomCourt(m)}</span>
                          <span className="text-xs font-semibold whitespace-nowrap text-muted-foreground">
                            {m.heuresSemaine} h / {m.heuresContrat} h
                          </span>
                        </span>
                        <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <motion.span
                            initial={{ width: 0 }}
                            animate={{ width: `${(m.heuresSemaine / m.heuresContrat) * 100}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="block h-full rounded-full bg-primary"
                          />
                        </span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              ) : (
                <RadioGroup value={vehiculeId} onValueChange={setVehiculeId} aria-labelledby="t-filtre" className="gap-1">
                  {vehicules.map((v) => (
                    <Label
                      key={v.id}
                      htmlFor={`veh-${v.id}`}
                      className={cn(
                        "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-semibold transition-colors",
                        v.id === vehiculeId ? "bg-accent" : "hover:bg-background"
                      )}
                    >
                      <RadioGroupItem id={`veh-${v.id}`} value={v.id} className="size-[18px]" />
                      <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-lien">
                        <Car aria-hidden="true" className="size-4.5" />
                      </span>
                      <span className="flex flex-col">
                        {v.modele}
                        <span className="text-xs font-semibold text-muted-foreground">
                          {v.boite} · {v.immatriculation}
                        </span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              )}
            </Panneau>
          )}
          <Panneau aria-labelledby="t-leg" className="flex flex-col gap-2.5 p-5 text-[13px]">
            <TitrePanneau id="t-leg" className="text-base sm:text-base">
              Légende
            </TitrePanneau>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-0.5 w-6 rounded bg-corail" /> heure actuelle
            </span>
            <span className="text-muted-foreground">
              Cliquez sur une leçon pour l&apos;ouvrir, la déplacer ou envoyer un rappel.
            </span>
          </Panneau>
        </aside>
      </div>

      <Sheet open={!!leconOuverte} onOpenChange={(o) => !o && setOuverte(null)}>
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
          {leconOuverte && (
            <DetailLecon
              lecon={leconOuverte}
              conflit={enConflit.has(leconOuverte.id)}
              avecFiche={!moniteurFixe}
              moniteurs={moniteurs}
              onDeplacee={() => setOuverte(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}

type Colonne = { cle: string; titre: string; aujourdhui: boolean }
type Placable = { id: string; debut: string; dureeMin: number; moniteurId: string }

function GrilleHoraire({
  vue,
  colonnes,
  heures,
  colonneDe,
  ligne,
  span,
  lecons,
  indispos,
  liberes,
  samedi,
  debutFermeture,
  offsetMaintenant,
  heureMaintenant,
  grouper,
  enConflit,
  teinte,
  teinteColonne,
  onOuvrir,
}: {
  vue: Vue
  colonnes: Colonne[]
  heures: number[]
  colonneDe: (l: { debut: string; moniteurId: string }) => number
  ligne: (debut: string) => number
  span: (dureeMin: number) => number
  lecons: Lecon[]
  indispos: (Placable & { motif: string })[]
  liberes: (Placable & { elevesNotifies: number })[]
  samedi: (cle: string) => boolean
  debutFermeture: number
  offsetMaintenant: number
  heureMaintenant: string
  grouper: (liste: Lecon[], colonne: (l: Lecon) => number) => Lecon[][]
  enConflit: Set<string>
  teinte?: (id: string) => string
  teinteColonne?: (id: string) => string
  onOuvrir: (id: string) => void
}) {
  const aujourdhuiVisible = colonnes.some((c) => c.aujourdhui)
  return (
    <div
      className="relative grid min-w-[760px]"
      style={{
        gridTemplateColumns: `56px repeat(${colonnes.length}, minmax(110px, 1fr))`,
        gridTemplateRows: `52px repeat(${heures.length}, ${HAUTEUR_HEURE}px)`,
      }}
    >
      {colonnes.map((c, i) => (
        <div
          key={c.cle}
          style={{ gridColumn: i + 2, gridRow: 1 }}
          className={cn(
            "flex items-center gap-2 border-s border-ligne px-3 text-[13px] font-bold text-muted-foreground",
            vue === "semaine" && c.aujourdhui && "bg-accent font-extrabold text-lien"
          )}
        >
          {teinteColonne && <span aria-hidden="true" className={cn("size-2.5 rounded-full", teinteColonne(c.cle))} />}
          {c.titre}
          {vue === "semaine" && c.aujourdhui && (
            <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-extrabold text-white">Aujourd&apos;hui</span>
          )}
        </div>
      ))}

      {heures.map((h, i) => (
        <div key={h} style={{ gridColumn: "1 / -1", gridRow: i + 2 }} className="border-t border-ligne px-2 py-1 text-xs text-muted-foreground">
          {String(h).padStart(2, "0")}:00
        </div>
      ))}

      {vue === "semaine" &&
        colonnes.map((c, i) =>
          c.aujourdhui ? (
            <div key={`fond-${c.cle}`} style={{ gridColumn: i + 2, gridRow: `2 / ${heures.length + 2}` }} className="bg-accent/40" />
          ) : null
        )}

      {colonnes.map((c, i) =>
        samedi(c.cle) ? (
          <div
            key={`ferme-${c.cle}`}
            style={{ gridColumn: i + 2, gridRow: `${debutFermeture} / ${heures.length + 2}` }}
            className={cn("flex items-center justify-center text-xs font-semibold text-muted-foreground", HACHURES)}
          >
            Fermé
          </div>
        ) : null
      )}

      {indispos.map((i) => (
        <div
          key={i.id}
          style={{ gridColumn: colonneDe(i), gridRow: `${ligne(i.debut)} / span ${span(i.dureeMin)}` }}
          className={cn("m-[3px] rounded-[10px] border border-dashed border-ligne-forte px-2 py-1.5 text-xs font-bold text-encre-2", HACHURES)}
        >
          Indisponible · {i.motif}
        </div>
      ))}

      {liberes.map((c) => (
        <motion.div
          key={c.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          style={{ gridColumn: colonneDe(c), gridRow: `${ligne(c.debut)} / span ${span(c.dureeMin)}` }}
          className="m-[3px] flex flex-col gap-0.5 rounded-[10px] border border-dashed border-jaune bg-doux-jaune px-2 py-1.5 text-xs"
        >
          <strong className="text-[13px] text-foreground">Créneau libéré</strong>
          <span className="text-doux-jaune-texte">{c.elevesNotifies} élèves notifiés</span>
        </motion.div>
      ))}

      {grouper(lecons, colonneDe).map((groupe, gi) => {
        const premier = groupe[0]
        return (
          <div
            key={`${premier.id}-g`}
            style={{
              gridColumn: colonneDe(premier),
              gridRow: `${ligne(premier.debut)} / span ${Math.max(...groupe.map((l) => span(l.dureeMin)))}`,
            }}
            className="m-[3px] flex min-w-0 flex-col gap-1"
          >
            {groupe.map((l, li) => (
              <BlocLecon
                key={l.id}
                lecon={l}
                conflit={enConflit.has(l.id)}
                compact={groupe.length > 1}
                teinte={teinte?.(l.moniteurId)}
                delai={Math.min(gi * 0.025 + li * 0.04, 0.6)}
                onOuvrir={() => onOuvrir(l.id)}
              />
            ))}
          </div>
        )
      })}

      {aujourdhuiVisible && (
        <div
          aria-hidden="true"
          style={{
            gridColumn: vue === "semaine" ? colonnes.findIndex((c) => c.aujourdhui) + 2 : `2 / ${colonnes.length + 2}`,
            gridRow: `2 / ${heures.length + 2}`,
          }}
          className="pointer-events-none relative z-20"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
            className="absolute inset-x-0 h-0.5 origin-left bg-corail"
            style={{ top: offsetMaintenant }}
          >
            <span className="absolute -top-[5px] -start-[5px] size-3 rounded-full bg-corail">
              <span className="absolute inset-0 animate-ping rounded-full bg-corail opacity-60" />
            </span>
            <span className="absolute -top-6 end-1 rounded-md bg-corail px-1.5 py-0.5 text-[10px] font-extrabold text-nuit">
              {heureMaintenant}
            </span>
          </motion.div>
        </div>
      )}
    </div>
  )
}

function BlocLecon({
  lecon: l,
  conflit,
  compact,
  teinte,
  delai,
  onOuvrir,
}: {
  lecon: Lecon
  conflit: boolean
  compact: boolean
  teinte?: string
  delai: number
  onOuvrir: () => void
}) {
  const style = conflit
    ? "border-2 border-dashed border-corail bg-surface"
    : l.statut === "absence"
      ? "border border-doux-rouge-ligne bg-doux-rouge"
      : l.statut === "planifiee"
        ? "border border-ligne-forte bg-accent"
        : "border border-ligne bg-muted"
  return (
    <motion.button
      type="button"
      onClick={onOuvrir}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: delai, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className={cn(
        "relative flex min-h-0 flex-1 flex-col gap-1 overflow-hidden rounded-[10px] px-2 py-1.5 text-start text-xs text-foreground outline-none transition-shadow hover:z-10 hover:shadow-carte-survol focus-visible:ring-3 focus-visible:ring-ring/60",
        style
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        {teinte && <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", teinte)} />}
        {!compact && (
          <AvatarInitiales prenom={l.eleve.prenom} nom={l.eleve.nom} taille="xs" rond className="size-5 text-[9px]" />
        )}
        <strong className="truncate text-[13px]">{nomCourt(l.eleve)}</strong>
        <span className="sr-only">
          , {heure(l.debut)} avec {nomCourt(l.moniteur)}
        </span>
      </span>
      {!compact &&
        (conflit ? (
          <span className="leading-tight font-bold text-doux-rouge-texte">
            <span aria-hidden="true">▲ </span>Conflit
          </span>
        ) : (
          <span className="truncate text-encre-2">
            {STATUT_LECON[l.statut]}
            {l.dureeMin > 60 && ` · ${l.dureeMin / 60} h`}
          </span>
        ))}
    </motion.button>
  )
}

function DetailLecon({
  lecon: l,
  conflit,
  avecFiche,
  moniteurs,
  onDeplacee,
}: {
  lecon: Lecon
  conflit: boolean
  moniteurs: Donnees["moniteurs"]
  onDeplacee: () => void
  avecFiche: boolean
}) {
  const infos = [
    { icone: UserRound, texte: `Moniteur : ${l.moniteur.prenom} ${l.moniteur.nom}` },
    { icone: Car, texte: `${l.vehicule.modele} · boîte ${l.vehicule.boite} · ${l.vehicule.immatriculation}` },
    { icone: MapPin, texte: l.lieuRdv },
    {
      icone: Clock3,
      texte: `Réservée le ${dateCourte(l.reserveeLe)}${l.deplacements ? ` · déplacée ${l.deplacements} fois` : ""}`,
    },
  ]
  return (
    <>
      <div className="relative overflow-hidden bg-encre px-6 pt-10 pb-6 text-white">
        <div aria-hidden="true" className="absolute -top-16 -right-10 size-48 rounded-full bg-primary/50 blur-3xl" />
        <SheetHeader className="relative gap-3 p-0">
          <div className="flex items-center gap-4">
            <AvatarInitiales prenom={l.eleve.prenom} nom={l.eleve.nom} taille="lg" />
            <div className="flex flex-col gap-1">
              <SheetTitle className="text-xl font-extrabold text-white">
                {l.eleve.prenom} {l.eleve.nom}
              </SheetTitle>
              <SheetDescription className="text-sm text-sidebar-foreground">
                {dateLongue(l.debut)} · {plageHoraire(l.debut, l.dureeMin)}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>
      </div>
      <div className="flex flex-col gap-5 p-6">
        {conflit && (
          <p
            role="alert"
            className="rounded-xl border border-doux-rouge-ligne bg-doux-rouge px-3.5 py-2.5 text-sm font-semibold text-doux-rouge-texte"
          >
            <span aria-hidden="true">▲ </span>Cette leçon est en conflit avec une autre réservation.
          </p>
        )}
        <ul className="flex flex-col gap-3 text-sm">
          {infos.map(({ icone: Icone, texte }, i) => (
            <motion.li
              key={texte}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              className="flex items-center gap-3"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-lien">
                <Icone aria-hidden="true" className="size-4" />
              </span>
              <span className="font-medium">{texte}</span>
            </motion.li>
          ))}
        </ul>
        <div className="flex flex-col gap-2 rounded-2xl bg-background p-4">
          <span className="text-xs font-bold text-muted-foreground uppercase">Statut</span>
          <span className="text-sm font-extrabold">{STATUT_LECON[l.statut]}</span>
          {l.commentaire && <span className="text-sm text-encre-2">« {l.commentaire} »</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {avecFiche && (
            <Link href={`/admin/eleves/${l.eleve.id}`} className={cn(buttonVariants(), "h-11 rounded-xl px-4 font-bold")}>
              Voir la fiche
            </Link>
          )}
          {avecFiche && l.statut === "planifiee" && (
            <DeplacerLecon key={`deplacer-${l.id}`} lecon={l} moniteurs={moniteurs} onDeplacee={onDeplacee} />
          )}
          {avecFiche && l.statut === "planifiee" && (
            <BoutonRappelLecon key={`rappel-${l.id}`} leconId={l.id} prenom={l.eleve.prenom} className="h-11 rounded-xl px-4 font-bold" />
          )}
        </div>
      </div>
    </>
  )
}

function VueMois({
  donnees,
  teinte,
  onChoisir,
}: {
  donnees: Donnees
  teinte: (id: string) => string
  onChoisir: (j: string) => void
}) {
  const { mois, aujourdhui, jours, moniteurs } = donnees
  const vide = jourSemaine(mois[0].jour)
  const max = Math.max(...mois.map((m) => m.total), 1)
  return (
    <div className="min-w-[640px] p-4">
      <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs font-bold text-muted-foreground uppercase">
        {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: vide }, (_, i) => (
          <span key={`v-${i}`} />
        ))}
        {mois.map((m, i) => {
          const cliquable = jours.includes(m.jour)
          const contenu = (
            <>
              <span
                className={cn(
                  "text-sm font-extrabold",
                  m.jour === aujourdhui && "flex size-7 items-center justify-center rounded-full bg-primary text-white"
                )}
              >
                {numeroJour(m.jour)}
              </span>
              {m.total > 0 && (
                <>
                  <span className="text-[11px] font-bold text-encre-2">
                    {m.total} leçon{m.total > 1 ? "s" : ""}
                  </span>
                  <span aria-hidden="true" className="mt-auto flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    {moniteurs.map((mo) =>
                      m.parMoniteur[mo.id] ? (
                        <span key={mo.id} className={teinte(mo.id)} style={{ width: `${(m.parMoniteur[mo.id] / max) * 100}%` }} />
                      ) : null
                    )}
                  </span>
                </>
              )}
            </>
          )
          const classes = cn(
            "flex h-24 w-full flex-col items-start gap-1 rounded-xl border p-2 text-start",
            m.jour === aujourdhui ? "border-primary bg-accent/50" : "border-ligne",
            jourSemaine(m.jour) === 6 && "bg-muted/50"
          )
          return (
            <motion.div
              key={m.jour}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.012 }}
            >
              {cliquable ? (
                <button
                  type="button"
                  onClick={() => onChoisir(m.jour)}
                  aria-label={`${dateLongue(m.jour)} : ${m.total} leçon${m.total > 1 ? "s" : ""}, ouvrir la vue jour`}
                  className={cn(
                    classes,
                    "outline-none transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-carte-survol focus-visible:ring-3 focus-visible:ring-ring/50"
                  )}
                >
                  {contenu}
                </button>
              ) : (
                <div className={classes}>{contenu}</div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
