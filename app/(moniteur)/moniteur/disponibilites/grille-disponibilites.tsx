"use client"

import { useState, useTransition } from "react"
import { motion } from "framer-motion"
import { CalendarOff, Loader2, Plus, Save } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { declarerAbsence, enregistrerDisponibilites } from "@/lib/actions/moniteurs"
import { dateLongue, plageHoraire } from "@/lib/dates"
import type { getDisponibilites } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

type Donnees = Awaited<ReturnType<typeof getDisponibilites>>

const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]

export function GrilleDisponibilites({ donnees }: { donnees: Donnees }) {
  const { moniteur, fiche, indisponibilites, horaires, aujourdhui } = donnees
  const heures = Array.from({ length: horaires.fermeture - horaires.ouverture }, (_, i) => horaires.ouverture + i)
  const [cases, setCases] = useState<Set<string>>(() => {
    const s = new Set<string>()
    for (const [j, plages] of Object.entries(fiche.disponibilites))
      for (const [a, b] of plages) for (let h = a; h < b; h++) s.add(`${j}-${h}`)
    return s
  })
  const [peinture, setPeinture] = useState<null | boolean>(null)
  const [envoi, demarrer] = useTransition()
  const [envoiAbsence, demarrerAbsence] = useTransition()
  const ferme = (j: number, h: number) => j === 5 && h >= horaires.fermetureSamedi

  const basculer = (cle: string, valeur?: boolean) =>
    setCases((s) => {
      const n = new Set(s)
      const actif = valeur ?? !n.has(cle)
      if (actif) n.add(cle)
      else n.delete(cle)
      return n
    })

  function enregistrer() {
    // Cases cochées → plages continues par jour : { "0": [[8, 12], [13, 18]], … }
    const plages: Record<string, [number, number][]> = {}
    for (let j = 0; j < JOURS.length; j++) {
      const liste: [number, number][] = []
      for (const h of heures) {
        if (!cases.has(`${j}-${h}`) || ferme(j, h)) continue
        const derniere = liste.at(-1)
        if (derniere && derniere[1] === h) derniere[1] = h + 1
        else liste.push([h, h + 1])
      }
      if (liste.length) plages[String(j)] = liste
    }
    demarrer(async () => {
      const r = await enregistrerDisponibilites(moniteur.id, plages)
      if (r.ok) toast.success("Disponibilités enregistrées", { description: `${cases.size} h par semaine.` })
      else toast.error("Disponibilités non enregistrées", { description: r.erreur })
    })
  }

  function absence(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    demarrerAbsence(async () => {
      const r = await declarerAbsence(moniteur.id, { date: String(f.get("date") ?? ""), motif: String(f.get("motif") ?? "") })
      if (!r.ok) {
        toast.error("Absence non enregistrée", { description: r.erreur })
        return
      }
      form.reset()
      toast.success("Absence déclarée", {
        description: r.aReplanifier
          ? `${r.aReplanifier} leçon(s) à replanifier : l'administrateur est prévenu.`
          : "Aucune leçon prévue ce jour-là. L'administrateur est prévenu.",
      })
    })
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <section
        aria-labelledby="t-grille"
        className="min-w-0 flex-[2_1_560px] rounded-carte border border-border bg-surface p-6 shadow-carte"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h2 id="t-grille" className="text-lg font-extrabold">
              Semaine type
            </h2>
            <span className="text-[13px] text-muted-foreground">
              Cliquez ou glissez sur les créneaux pour les activer. Les élèves ne réservent que sur vos créneaux disponibles.
            </span>
          </div>
          <span className="rounded-full bg-doux-vert px-3 py-1 text-sm font-extrabold text-doux-vert-texte">{cases.size} h / semaine</span>
        </div>
        <div className="overflow-x-auto">
          <div
            className="grid min-w-[520px] select-none gap-1.5"
            style={{ gridTemplateColumns: `52px repeat(${JOURS.length}, minmax(0, 1fr))` }}
            onPointerUp={() => setPeinture(null)}
            onPointerLeave={() => setPeinture(null)}
          >
            <span />
            {JOURS.map((j) => (
              <span key={j} className="pb-1 text-center text-xs font-extrabold text-muted-foreground uppercase">
                {j}
              </span>
            ))}
            {heures.map((h) => (
              <div key={h} className="contents">
                <span className="flex items-center text-xs font-semibold text-muted-foreground">{String(h).padStart(2, "0")}:00</span>
                {JOURS.map((j, ji) => {
                  const cle = `${ji}-${h}`
                  const actif = cases.has(cle)
                  if (ferme(ji, h)) {
                    return <span key={cle} className="h-9 rounded-lg bg-muted/60" aria-hidden="true" />
                  }
                  return (
                    <motion.button
                      key={cle}
                      type="button"
                      aria-pressed={actif}
                      aria-label={`${j} ${h} h–${h + 1} h`}
                      whileTap={{ scale: 0.9 }}
                      onPointerDown={(e) => {
                        e.preventDefault()
                        setPeinture(!actif)
                        basculer(cle, !actif)
                      }}
                      onPointerEnter={() => peinture !== null && basculer(cle, peinture)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          basculer(cle)
                        }
                      }}
                      className={cn(
                        "relative h-9 overflow-hidden rounded-lg border outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                        actif ? "border-transparent" : "border-ligne bg-background hover:border-ligne-forte"
                      )}
                    >
                      <motion.span
                        aria-hidden="true"
                        initial={false}
                        animate={{ scale: actif ? 1 : 0, opacity: actif ? 1 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-menthe"
                      />
                    </motion.button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={enregistrer} disabled={envoi} className="h-11 rounded-xl px-5 font-bold disabled:opacity-100">
            {envoi ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Save aria-hidden="true" />}
            Enregistrer
          </Button>
        </div>
      </section>

      <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
        <section aria-labelledby="t-abs" className="flex flex-col gap-3 rounded-carte border border-border bg-surface p-6 shadow-carte">
          <h2 id="t-abs" className="flex items-center gap-2 text-base font-extrabold">
            <CalendarOff aria-hidden="true" className="size-4.5 text-lien" /> Absences prévues
          </h2>
          {indisponibilites.map((i) => (
            <div key={i.id} className="flex flex-col rounded-xl bg-background px-3.5 py-2.5 text-sm">
              <span className="font-bold">{i.motif}</span>
              <span className="text-xs text-muted-foreground">
                {dateLongue(i.debut)} · {plageHoraire(i.debut, i.dureeMin)}
              </span>
            </div>
          ))}
          <form
            className="mt-2 flex flex-col gap-3 border-t border-ligne pt-4"
            onSubmit={absence}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="abs-date" className="text-sm font-bold">
                Date
              </Label>
              <Input id="abs-date" name="date" type="date" min={aujourdhui} required className="h-11 rounded-xl bg-background" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="abs-motif" className="text-sm font-bold">
                Motif
              </Label>
              <Input id="abs-motif" name="motif" maxLength={80} placeholder="Formation, congé…" required className="h-11 rounded-xl bg-background" />
            </div>
            <Button type="submit" variant="outline" disabled={envoiAbsence} className="h-11 rounded-xl font-bold">
              {envoiAbsence ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Plus aria-hidden="true" />} Déclarer une absence
            </Button>
          </form>
        </section>
      </aside>
    </div>
  )
}
