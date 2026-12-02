"use client"

import { useState, useTransition } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Car, Loader2, MapPin, MessageSquareQuote } from "lucide-react"
import { toast } from "sonner"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { EtatVide } from "@/components/etat-vide"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { annulerLecon } from "@/lib/actions/lecons"
import { abregeJour, dateLongue, numeroJour, plageHoraire, versDate } from "@/lib/dates"
import type { getLeconsEleve } from "@/lib/donnees/requetes"
import { STATUT_LECON } from "@/lib/libelles"
import { cn } from "@/lib/utils"

type Donnees = Awaited<ReturnType<typeof getLeconsEleve>>
type Lecon = Donnees["aVenir"][number]

const STYLE_STATUT: Record<string, string> = {
  effectuee: "bg-risque-faible-bg text-risque-faible-fg",
  absence: "bg-risque-eleve-bg text-risque-eleve-fg",
  annulation_tardive: "bg-risque-moyen-bg text-risque-moyen-fg",
  annulee: "bg-muted text-muted-foreground",
  planifiee: "bg-accent text-lien-fort",
}

export function ListeLecons({ donnees }: { donnees: Donnees }) {
  const [onglet, setOnglet] = useState<"avenir" | "passees">("avenir")
  const [annulees, setAnnulees] = useState<string[]>([])
  const [aAnnuler, setAAnnuler] = useState<Lecon | null>(null)
  const [envoi, demarrer] = useTransition()

  const aVenir = donnees.aVenir.filter((l) => !annulees.includes(l.id))
  const heuresAvant = (l: Lecon) =>
    Math.round((versDate(l.debut).getTime() - versDate(donnees.maintenant).getTime()) / 3_600_000)
  const tardive = aAnnuler ? heuresAvant(aAnnuler) < donnees.delaiAnnulationHeures : false
  const liste = onglet === "avenir" ? aVenir : donnees.passees

  return (
    <section className="flex flex-col gap-5">
      <div role="tablist" aria-label="Leçons" className="flex w-fit gap-1 rounded-xl bg-secondary p-1">
        {(
          [
            ["avenir", `À venir (${aVenir.length})`],
            ["passees", `Passées (${donnees.passees.length})`],
          ] as const
        ).map(([v, l]) => (
          <button
            key={v}
            role="tab"
            type="button"
            aria-selected={onglet === v}
            onClick={() => setOnglet(v)}
            className={cn(
              "relative h-10 rounded-lg px-4 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              onglet === v ? "font-extrabold" : "font-semibold text-encre-2"
            )}
          >
            {onglet === v && (
              <motion.span layoutId="onglet-lecons" aria-hidden="true" className="absolute inset-0 rounded-lg bg-surface shadow-carte" />
            )}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>

      {liste.length === 0 ? (
        <div className="rounded-carte border border-border bg-surface shadow-carte">
          <EtatVide
            illustration="voiture"
            titre={onglet === "avenir" ? "Aucune leçon à venir" : "Pas encore de leçon passée"}
            texte={onglet === "avenir" ? "Réserve ton prochain créneau depuis l'accueil." : undefined}
          />
        </div>
      ) : (
        <ol className="relative flex flex-col gap-4 ps-8 before:absolute before:top-3 before:bottom-3 before:start-[11px] before:w-0.5 before:rounded-full before:bg-ligne-forte">
          <AnimatePresence initial={false}>
            {liste.map((l, i) => (
              <motion.li
                key={l.id}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24, height: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.4), duration: 0.3 }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-5 -start-[29px] size-4 rounded-full border-4 border-background",
                    l.statut === "planifiee" ? "bg-primary" : l.statut === "effectuee" ? "bg-menthe" : "bg-corail"
                  )}
                />
                <article className="flex flex-wrap items-center gap-4 rounded-carte border border-border bg-surface p-4 shadow-carte transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-carte-survol">
                  <span
                    className={cn(
                      "flex h-16 w-14 flex-col items-center justify-center rounded-2xl",
                      l.statut === "planifiee" ? "bg-primary text-white" : "bg-muted"
                    )}
                  >
                    <span className="text-[10px] font-extrabold opacity-80">{abregeJour(l.debut)}</span>
                    <span className="text-xl leading-none font-extrabold">{numeroJour(l.debut)}</span>
                  </span>
                  <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1">
                    <span className="font-extrabold">
                      <span className="sr-only">{dateLongue(l.debut)}, </span>
                      {plageHoraire(l.debut, l.dureeMin)}
                    </span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <AvatarInitiales prenom={l.moniteur.prenom} nom={l.moniteur.nom} taille="xs" rond className="size-5 text-[9px]" />
                        {l.moniteur.prenom} {l.moniteur.nom}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Car aria-hidden="true" className="size-3.5" /> {l.vehicule.modele}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin aria-hidden="true" className="size-3.5" /> {l.lieuRdv}
                      </span>
                    </span>
                    {l.commentaire && l.statut !== "planifiee" && (
                      <span className="mt-1 flex items-start gap-1.5 text-sm text-encre-2">
                        <MessageSquareQuote aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lien" />« {l.commentaire} »
                      </span>
                    )}
                  </div>
                  <div className="ms-auto flex items-center gap-2">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-extrabold", STYLE_STATUT[l.statut])}>
                      {STATUT_LECON[l.statut]}
                    </span>
                    {l.statut === "planifiee" && (
                      <Button variant="outline" className="h-9 rounded-lg px-3 font-bold" onClick={() => setAAnnuler(l)}>
                        Annuler
                      </Button>
                    )}
                  </div>
                </article>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}

      <Dialog open={!!aAnnuler} onOpenChange={(o) => !o && setAAnnuler(null)}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Annuler cette leçon ?</DialogTitle>
            <DialogDescription>
              {aAnnuler && `${dateLongue(aAnnuler.debut)} · ${plageHoraire(aAnnuler.debut, aAnnuler.dureeMin)}`}
            </DialogDescription>
          </DialogHeader>
          <p
            className={cn(
              "rounded-xl px-4 py-3 text-sm font-semibold",
              tardive ? "bg-doux-rouge text-doux-rouge-texte" : "bg-doux-vert text-doux-vert-texte"
            )}
          >
            {tardive
              ? `▲ Moins de ${donnees.delaiAnnulationHeures} h avant la leçon : elle sera décomptée de ton forfait.`
              : `● Plus de ${donnees.delaiAnnulationHeures} h avant la leçon : l'annulation est gratuite.`}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setAAnnuler(null)}>
              Garder la leçon
            </Button>
            <Button
              className="h-11 rounded-xl bg-corail font-extrabold text-nuit hover:bg-[#FF805F]"
              disabled={envoi}
              onClick={() => {
                if (!aAnnuler) return
                const cible = aAnnuler
                demarrer(async () => {
                  const r = await annulerLecon({ leconId: cible.id, eleveId: donnees.eleveId })
                  if (!r.ok) {
                    toast.error("Annulation impossible", { description: r.erreur })
                    return
                  }
                  setAnnulees((a) => [...a, cible.id])
                  setAAnnuler(null)
                  toast.success("Leçon annulée", {
                    description: r.donnees?.tardive
                      ? "Hors délai : elle est décomptée de ton forfait. Le créneau est proposé à la liste d'attente."
                      : "Annulation gratuite. Le créneau est proposé à la liste d'attente.",
                  })
                })
              }}
            >
              {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
              Confirmer l&apos;annulation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
