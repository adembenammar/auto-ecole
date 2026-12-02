"use client"

import { useState, useTransition } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Bell, Building2, CalendarClock, Clock, Loader2, Save, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { enregistrerParametres } from "@/lib/actions/parametres"
import type { HoraireJour } from "@/lib/services/horaires"
import type { Parametres } from "@/lib/types"

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"]

function Section({ icone: Icone, titre, texte, children }: { icone: LucideIcon; titre: string; texte: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 rounded-carte border border-border bg-surface p-6 shadow-carte transition-shadow hover:shadow-carte-survol lg:grid-cols-[260px_1fr]">
      <div className="flex gap-3 lg:flex-col">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-lien-fort">
          <Icone aria-hidden="true" className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-extrabold">{titre}</h2>
          <p className="text-sm text-muted-foreground">{texte}</p>
        </div>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  )
}

function Champ({ id, label, ...props }: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-sm font-bold">
        {label}
      </Label>
      <Input id={id} className="h-11 rounded-xl bg-background" {...props} />
    </div>
  )
}

function Interrupteur({
  id,
  label,
  aide,
  valeur: v,
  onChange: setV,
}: {
  id: string
  label: string
  aide?: string
  valeur: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <Label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl p-2 transition-colors hover:bg-background">
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-bold">{label}</span>
        {aide && <span className="text-xs font-normal text-muted-foreground">{aide}</span>}
      </span>
      <Switch id={id} checked={v} onCheckedChange={setV} />
    </Label>
  )
}

export function FormulaireParametres({
  parametres,
  dureeLeconMin,
  horairesJours,
  coordonnees,
  rappels,
}: {
  parametres: Parametres
  dureeLeconMin: number
  horairesJours: HoraireJour[]
  coordonnees: { telephone: string; adresse: string }
  rappels: { veille: boolean; h2: boolean }
}) {
  const initial = {
    delai: parametres.delaiAnnulationHeures,
    duree: dureeLeconMin,
    interrupteurs: {
      rappelVeille: rappels.veille,
      rappelH2: rappels.h2,
      afficherEstimationEleve: parametres.afficherEstimationEleve,
    },
  }
  const [delai, setDelai] = useState(initial.delai)
  const [duree, setDuree] = useState(initial.duree)
  const [inter, setInter] = useState(initial.interrupteurs)
  const [modifie, setModifie] = useState(false)
  const [envoi, demarrer] = useTransition()

  const basculer = (cle: keyof typeof inter) => (v: boolean) => {
    setInter((x) => ({ ...x, [cle]: v }))
    setModifie(true)
  }

  function annuler() {
    setDelai(initial.delai)
    setDuree(initial.duree)
    setInter(initial.interrupteurs)
    setModifie(false)
  }

  function enregistrer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const texte = (cle: string) => String(f.get(cle) ?? "")
    demarrer(async () => {
      const r = await enregistrerParametres({
        nomAutoEcole: texte("nom"),
        telephone: texte("tel"),
        adresse: texte("adresse"),
        dureeLeconMin: duree as 45 | 60 | 90 | 120,
        delaiAnnulationHeures: delai,
        horairesJours: JOURS.map((_, i) => ({ ouverture: texte(`ouv-${i}`), fermeture: texte(`ferm-${i}`) })),
        ...inter,
      })
      if (!r.ok) {
        toast.error("Paramètres non enregistrés", { description: r.erreur })
        return
      }
      setModifie(false)
      toast.success("Paramètres enregistrés", { description: "Ils s'appliquent dès maintenant aux réservations." })
    })
  }

  return (
    <form onSubmit={enregistrer} onReset={annuler} onChange={() => setModifie(true)} className="flex flex-col gap-6 pb-24">
      <Section icone={Building2} titre="Auto-école" texte="Coordonnées affichées aux élèves et dans les e-mails.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="nom" name="nom" label="Nom" required defaultValue={parametres.nomAutoEcole} />
          <Champ id="tel" name="tel" label="Téléphone" type="tel" defaultValue={coordonnees.telephone} placeholder="01 23 45 67 89" />
          <div className="sm:col-span-2">
            <Champ id="adresse" name="adresse" label="Adresse" defaultValue={coordonnees.adresse} placeholder="12 rue de la République, 75001 Paris" />
          </div>
        </div>
      </Section>

      <Section icone={CalendarClock} titre="Leçons et annulations" texte="Règles appliquées à toutes les réservations.">
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 text-sm font-bold">Durée d&apos;une leçon</legend>
          <div className="flex flex-wrap gap-2">
            {[45, 60, 90, 120].map((d) => (
              <label
                key={d}
                className="relative flex h-11 cursor-pointer items-center rounded-xl border border-input px-4 text-sm font-bold has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
              >
                <input type="radio" name="duree" checked={duree === d} onChange={() => { setDuree(d); setModifie(true) }} className="sr-only" />
                {duree === d && (
                  <motion.span
                    layoutId="duree-lecon"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 500, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-primary"
                  />
                )}
                <span className={duree === d ? "relative text-white" : "relative"}>{d} min</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-3">
          <Label id="l-delai" className="text-sm font-bold">
            Annulation gratuite jusqu&apos;à <span className="text-lien">{delai} h</span> avant la leçon
          </Label>
          <Slider
            aria-labelledby="l-delai"
            min={12}
            max={96}
            step={12}
            value={[delai]}
            onValueChange={([v]) => {
              setDelai(v)
              setModifie(true)
            }}
          />
          <span className="text-xs text-muted-foreground">Au-delà, la leçon est décomptée du forfait.</span>
        </div>
      </Section>

      <Section icone={Clock} titre="Horaires d'ouverture" texte="Les créneaux réservables par les élèves en dépendent.">
        <div className="grid gap-2">
          {JOURS.map((j, i) => (
            <div key={j} className="grid grid-cols-[110px_1fr_1fr] items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-background">
              <span className="text-sm font-bold">{j}</span>
              <Input
                aria-label={`${j}, ouverture`}
                type="time"
                name={`ouv-${i}`}
                required
                defaultValue={horairesJours[i].ouverture}
                className="h-10 rounded-lg bg-background"
              />
              <Input
                aria-label={`${j}, fermeture`}
                type="time"
                name={`ferm-${i}`}
                required
                defaultValue={horairesJours[i].fermeture}
                className="h-10 rounded-lg bg-background"
              />
            </div>
          ))}
        </div>
      </Section>

      <Section icone={Bell} titre="Rappels et confidentialité" texte="Conforme au RGPD : rien n'est envoyé sans l'accord de l'élève.">
        <div className="flex flex-col gap-1">
          <Interrupteur id="rappel-veille" label="Rappel par e-mail la veille" valeur={inter.rappelVeille} onChange={basculer("rappelVeille")} />
          <Interrupteur id="rappel-h2" label="Rappel par SMS 2 heures avant" valeur={inter.rappelH2} onChange={basculer("rappelH2")} />
          <Interrupteur
            id="estimation"
            label="Montrer aux élèves l'estimation des heures restantes"
            valeur={inter.afficherEstimationEleve}
            onChange={basculer("afficherEstimationEleve")}
          />
        </div>
      </Section>

      <AnimatePresence>
        {modifie && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-nuit px-5 py-3 text-white shadow-flottante"
            role="status"
          >
            <span className="text-sm font-bold">Modifications non enregistrées</span>
            <div className="flex gap-2">
              <Button type="reset" variant="ghost" className="h-10 text-white hover:bg-white/10 hover:text-white">
                Annuler
              </Button>
              <Button type="submit" disabled={envoi} className="h-10 rounded-xl bg-jaune px-4 font-extrabold text-nuit hover:bg-jaune/90 disabled:opacity-100">
                {envoi ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Save aria-hidden="true" />}
                Enregistrer
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  )
}
