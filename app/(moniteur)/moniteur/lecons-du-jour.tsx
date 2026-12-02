"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Car, Check, Clock3, Loader2, MapPin, RotateCcw, X, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { EtatVide } from "@/components/etat-vide"
import { PastillePreparation } from "@/components/pastilles"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { validerLecon } from "@/lib/actions/lecons"
import { dureeTexte, plageHoraire } from "@/lib/dates"
import type { getEspaceMoniteur } from "@/lib/donnees/requetes"
import type { Niveau, StatutLecon } from "@/lib/types"
import { cn } from "@/lib/utils"

type Donnees = Awaited<ReturnType<typeof getEspaceMoniteur>>
type Lecon = Donnees["lecons"][number]
type StatutValidation = Extract<StatutLecon, "effectuee" | "absence" | "annulation_tardive">

const STATUTS: { valeur: StatutValidation; libelle: string; icone: LucideIcon; actif: string }[] = [
  { valeur: "effectuee", libelle: "Effectuée", icone: Check, actif: "bg-menthe text-[#0B3B2E] border-menthe" },
  { valeur: "absence", libelle: "Absence", icone: X, actif: "bg-risque-eleve-bg text-risque-eleve-fg border-doux-rouge-ligne" },
  {
    valeur: "annulation_tardive",
    libelle: "Annulation tardive",
    icone: RotateCcw,
    actif: "bg-risque-moyen-bg text-risque-moyen-fg border-[#F0D58A]",
  },
]

const VALIDES: Record<StatutValidation, { texte: string; style: string }> = {
  effectuee: { texte: "✓ Effectuée", style: "bg-risque-faible-bg text-risque-faible-fg" },
  absence: { texte: "✕ Absence", style: "bg-risque-eleve-bg text-risque-eleve-fg" },
  annulation_tardive: { texte: "⟲ Annulation tardive", style: "bg-risque-moyen-bg text-risque-moyen-fg" },
}

const CARTE = "rounded-carte border border-border bg-surface shadow-carte"

export function LeconsDuJour({ donnees }: { donnees: Donnees }) {
  const { lecons, aValiderIds, competences } = donnees
  const [selection, setSelection] = useState<string | null>(aValiderIds[0] ?? null)
  // Leçons déjà validées en base (statut enregistré), complétées au fil de la session.
  const [validees, setValidees] = useState<Record<string, StatutValidation>>(() =>
    Object.fromEntries(
      lecons.filter((l) => l.statut !== "planifiee" && l.statut !== "annulee").map((l) => [l.id, l.statut as StatutValidation])
    )
  )
  const lecon = lecons.find((l) => l.id === selection)

  return (
    <div className="flex flex-wrap items-start gap-6">
      <section aria-labelledby="t-jour" className="flex min-w-0 flex-[1_1_440px] flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="t-jour" className="text-lg font-extrabold">
            Mes leçons du jour
          </h2>
          <span className="text-sm font-semibold text-muted-foreground">
            {Object.keys(validees).length} / {lecons.length} validées
          </span>
        </div>
        {lecons.length === 0 ? (
          <div className={CARTE}>
            <EtatVide illustration="voiture" titre="Aucune leçon aujourd'hui" texte="Profitez-en pour mettre à jour vos disponibilités." />
          </div>
        ) : (
          <ol className="relative flex flex-col gap-3">
            {lecons.map((l, i) => (
              <motion.li
                key={l.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.35 }}
              >
                <CarteLecon
                  lecon={l}
                  selectionnee={l.id === selection}
                  aValider={aValiderIds.includes(l.id) && !validees[l.id]}
                  validee={validees[l.id]}
                  onSelect={() => setSelection(l.id)}
                />
              </motion.li>
            ))}
          </ol>
        )}
      </section>

      <div className="flex min-w-0 flex-[1_1_440px] flex-col">
        <AnimatePresence mode="wait">
          {lecon ? (
            <motion.div
              key={lecon.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              <FormulaireValidation
                lecon={lecon}
                competences={competences}
                onAnnuler={() => setSelection(null)}
                onEnregistrer={(statut) => setValidees((v) => ({ ...v, [lecon.id]: statut }))}
                dejaValidee={validees[lecon.id]}
              />
            </motion.div>
          ) : (
            <motion.div key="vide" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={CARTE}>
              <EtatVide
                titre="Aucune leçon sélectionnée"
                texte="Choisissez une leçon dans la liste pour indiquer son statut et évaluer les compétences."
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function CarteLecon({
  lecon: l,
  selectionnee,
  aValider,
  validee,
  onSelect,
}: {
  lecon: Lecon
  selectionnee: boolean
  aValider: boolean
  validee?: StatutValidation
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selectionnee}
      className={cn(
        "group relative flex w-full flex-col gap-3 rounded-carte border bg-surface p-4 text-start outline-none transition-[transform,box-shadow,border-color] duration-200 focus-visible:ring-4 focus-visible:ring-ring/40",
        selectionnee
          ? "border-primary shadow-[0_0_0_1px_var(--primary),0_14px_32px_-14px_rgb(91_63_217/0.5)]"
          : "border-border shadow-carte hover:-translate-y-0.5 hover:border-ligne-forte hover:shadow-carte-survol"
      )}
    >
      <div className="flex w-full flex-wrap items-center gap-4">
        <span
          className={cn(
            "flex h-14 w-16 flex-col items-center justify-center rounded-2xl transition-colors",
            selectionnee ? "bg-primary text-white" : "bg-jaune text-nuit"
          )}
        >
          <span className="text-base font-extrabold">{l.debut.slice(11)}</span>
          <span className={cn("text-[11px] font-bold", selectionnee && "text-[#E4DDFF]")}>{dureeTexte(l.dureeMin)}</span>
        </span>
        <AvatarInitiales prenom={l.eleve.prenom} nom={l.eleve.nom} taille="md" rond />
        <span className="flex min-w-0 flex-[1_1_160px] flex-col gap-1">
          <span className="text-base font-extrabold text-foreground">
            {l.eleve.prenom} {l.eleve.nom}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock3 aria-hidden="true" className="size-3.5" />
              {l.heures.effectuees} h / {l.heures.incluses} h
            </span>
            <span className="inline-flex items-center gap-1">
              <Car aria-hidden="true" className="size-3.5" />
              {l.vehicule.modele}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden="true" className="size-3.5" />
              {l.lieuRdv}
            </span>
          </span>
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={validee ?? (selectionnee ? "sel" : aValider ? "av" : "prep")}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2 }}
            className="ms-auto"
          >
            {validee ? (
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-extrabold", VALIDES[validee].style)}>
                {VALIDES[validee].texte}
              </span>
            ) : selectionnee ? (
              <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-extrabold text-accent-foreground">
                En cours de validation
              </span>
            ) : aValider ? (
              <span className="rounded-full bg-risque-moyen-bg px-2.5 py-1 text-xs font-extrabold text-risque-moyen-fg">
                <span aria-hidden="true">◷ </span>À valider
              </span>
            ) : l.preparation ? (
              <span className="flex flex-col items-end gap-1">
                <span className="text-[11px] font-bold text-muted-foreground">Préparation examen</span>
                <PastillePreparation score={l.preparation.score} />
              </span>
            ) : null}
          </motion.span>
        </AnimatePresence>
      </div>
      {l.aTravailler && l.aTravailler.length > 0 && (
        <span className="flex flex-wrap items-center gap-1.5 border-t border-ligne pt-3">
          <span className="text-xs font-bold text-muted-foreground">À travailler :</span>
          {l.aTravailler.map((s) => (
            <span key={s} className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
              {s}
            </span>
          ))}
        </span>
      )}
    </button>
  )
}

function FormulaireValidation({
  lecon,
  competences,
  onAnnuler,
  onEnregistrer,
  dejaValidee,
}: {
  lecon: Lecon
  competences: Donnees["competences"]
  onAnnuler: () => void
  onEnregistrer: (s: StatutValidation) => void
  dejaValidee?: StatutValidation
}) {
  const [statut, setStatut] = useState<StatutValidation>(dejaValidee ?? "effectuee")
  const [niveaux, setNiveaux] = useState<Record<string, Niveau>>({ ...lecon.eleve.competences })
  const [commentaire, setCommentaire] = useState("")
  const [envoi, setEnvoi] = useState(false)

  // Effectuée, absence et annulation tardive sont toutes décomptées du forfait.
  const apres = lecon.heures.effectuees + (dejaValidee ? 0 : lecon.dureeMin / 60)
  const progres = competences.filter((c) => niveaux[c.id] > lecon.eleve.competences[c.id]).length

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault()
    setEnvoi(true)
    const r = await validerLecon({
      leconId: lecon.id,
      statut,
      commentaire: commentaire || undefined,
      niveaux: statut === "effectuee" ? niveaux : undefined,
    })
    setEnvoi(false)
    if (!r.ok) {
      toast.error("Validation impossible", { description: r.erreur })
      return
    }
    onEnregistrer(statut)
    const libelle = STATUTS.find((s) => s.valeur === statut)!.libelle.toLowerCase()
    toast.success(`Leçon de ${lecon.eleve.prenom} validée : ${libelle}`, {
      description:
        (progres ? `${progres} compétence${progres > 1 ? "s" : ""} en progrès. ` : "") +
        "Le compteur d'heures de l'élève est à jour.",
    })
  }

  return (
    <section aria-labelledby="t-valid" className={cn(CARTE, "flex flex-col gap-6 p-6")}>
      <div className="flex items-start gap-4">
        <AvatarInitiales prenom={lecon.eleve.prenom} nom={lecon.eleve.nom} taille="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="t-valid" className="text-xl font-extrabold">
            Valider la leçon
          </h2>
          <span className="text-sm font-semibold text-muted-foreground">
            {lecon.eleve.prenom} {lecon.eleve.nom} · {plageHoraire(lecon.debut, lecon.dureeMin)} · {lecon.vehicule.modele}
          </span>
          {lecon.preparation && (
            <span className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
              Préparation à l&apos;examen
              <PastillePreparation
                score={lecon.preparation.score}
                facteurs={lecon.preparation.facteurs.map((f) => `${f.sens === "+" ? "Atout" : "À travailler"} : ${f.texte}`)}
              />
            </span>
          )}
        </div>
      </div>

      <form className="flex flex-col gap-6" onSubmit={enregistrer}>
        <fieldset>
          <legend className="mb-2.5 text-sm font-extrabold">Statut</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {STATUTS.map((s) => {
              const coche = statut === s.valeur
              const Icone = s.icone
              return (
                <label
                  key={s.valeur}
                  className={cn(
                    "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 text-center text-sm transition-colors has-focus-visible:ring-4 has-focus-visible:ring-ring/40",
                    coche ? cn("font-extrabold", s.actif) : "border-input bg-background font-bold text-encre-2 hover:border-ligne-forte"
                  )}
                >
                  <input
                    type="radio"
                    name="statut"
                    value={s.valeur}
                    checked={coche}
                    onChange={() => setStatut(s.valeur)}
                    className="sr-only"
                  />
                  <Icone aria-hidden="true" className="size-4" strokeWidth={2.6} />
                  {s.libelle}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-extrabold">Compétences travaillées</span>
            <span className="text-xs font-semibold text-muted-foreground">Niveau 1 à 4</span>
          </div>
          {competences.map((c) => {
            const avant = lecon.eleve.competences[c.id]
            const maintenant = niveaux[c.id]
            return (
              <fieldset key={c.id} className="flex flex-wrap items-center justify-between gap-2.5">
                <legend className="float-left flex items-center gap-2 text-sm font-semibold">
                  {c.libelle}
                  <AnimatePresence>
                    {maintenant > avant && (
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-full bg-risque-faible-bg px-2 py-0.5 text-[11px] font-extrabold text-risque-faible-fg"
                      >
                        <span aria-hidden="true">↑ </span>+{maintenant - avant}
                        <span className="sr-only"> niveau en plus</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </legend>
                <div className="relative grid grid-cols-[repeat(4,44px)] gap-1.5 rounded-xl bg-background p-1">
                  {([1, 2, 3, 4] as Niveau[]).map((n) => {
                    const coche = maintenant === n
                    return (
                      <label
                        key={n}
                        className={cn(
                          "relative flex h-10 cursor-pointer items-center justify-center rounded-[10px] text-[15px] font-extrabold transition-colors has-focus-visible:ring-4 has-focus-visible:ring-ring/40",
                          coche ? "text-white" : n <= maintenant ? "text-lien" : "text-encre-2 hover:bg-surface"
                        )}
                      >
                        {coche && (
                          <motion.span
                            layoutId={`niveau-${lecon.id}-${c.id}`}
                            aria-hidden="true"
                            transition={{ type: "spring", stiffness: 500, damping: 32 }}
                            className="absolute inset-0 rounded-[10px] bg-primary shadow-[0_6px_14px_-6px_rgb(91_63_217/0.9)]"
                          />
                        )}
                        <input
                          type="radio"
                          name={c.id}
                          value={n}
                          checked={coche}
                          onChange={() => setNiveaux((v) => ({ ...v, [c.id]: n }))}
                          className="sr-only"
                        />
                        <span className="sr-only">Niveau </span>
                        <motion.span
                          className="relative"
                          animate={coche ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                          transition={{ duration: 0.3 }}
                        >
                          {n}
                        </motion.span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )
          })}
        </div>

        <label className="flex flex-col gap-2 text-sm font-extrabold">
          Commentaire pour l&apos;élève
          <Textarea
            rows={3}
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            placeholder="Ce qui a progressé, ce qu'on travaillera la prochaine fois…"
            className="rounded-xl bg-background text-sm font-medium"
          />
        </label>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-ligne pt-5">
          <Button type="button" variant="outline" className="h-12 rounded-xl px-5 font-bold" onClick={onAnnuler}>
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={envoi}
            aria-busy={envoi}
            className="h-12 rounded-xl bg-corail px-6 text-[15px] font-extrabold text-nuit shadow-[0_10px_24px_-10px_rgb(255_107_74/0.9)] hover:bg-[#FF805F] disabled:opacity-100"
          >
            {envoi && <Loader2 aria-hidden="true" className="size-5 animate-spin" />}
            {envoi ? "Enregistrement…" : `Enregistrer · ${apres} h / ${lecon.heures.incluses} h`}
          </Button>
        </div>
      </form>
    </section>
  )
}
