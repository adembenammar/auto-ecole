"use client"

import { useState, useTransition } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { BellPlus, CalendarCheck2, Car, Clock3, Loader2, ShieldCheck, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { Confettis } from "@/components/confettis"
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
import { inscrireListeAttente, reserverLecon } from "@/lib/actions/lecons"
import { abregeJour, dateCourte, dateLongue, numeroJour, plageHoraire } from "@/lib/dates"
import type { getEspaceEleve } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

type Donnees = Awaited<ReturnType<typeof getEspaceEleve>>

const PREMIER = "premier"
const nomCourt = (p: { prenom: string; nom: string }) => `${p.prenom} ${p.nom.charAt(0)}.`

// Bouton radio visuellement remplacé par une tuile, toujours focalisable au clavier.
function Tuile({
  name,
  checked,
  onChange,
  className,
  children,
}: {
  name: string
  checked: boolean
  onChange: () => void
  className: string
  children: React.ReactNode
}) {
  return (
    <label className={cn("relative cursor-pointer has-focus-visible:ring-4 has-focus-visible:ring-ring/40", className)}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  )
}

export function Reservation({ donnees }: { donnees: Donnees }) {
  const { eleve, disponibilites, moniteurs, vehicules, heures, parametres } = donnees
  const [moniteurChoisi, setMoniteurChoisi] = useState(PREMIER)
  const [jourIndex, setJourIndex] = useState(1)
  const [heureChoisie, setHeureChoisie] = useState<string | null>("14:00")
  const [confirmation, setConfirmation] = useState(false)
  const [enCours, demarrer] = useTransition()
  const [fete, setFete] = useState(0)

  // Les créneaux libres sont recalculés par le serveur après chaque réservation.
  const libresPour = (c: (typeof disponibilites)[number]["creneaux"][number]) =>
    moniteurChoisi === PREMIER ? c.moniteursLibres : c.moniteursLibres.filter((id) => id === moniteurChoisi)

  const jourChoisi = disponibilites[jourIndex]
  const creneau = jourChoisi.creneaux.find(
    (c) => c.heure === heureChoisie && libresPour(c).length > 0
  )
  const moniteur = creneau && moniteurs.find((m) => m.id === libresPour(creneau)[0])
  const vehicule = moniteur && vehicules.find((v) => v.id === moniteur.vehiculeId)
  const debut = creneau && `${jourChoisi.jour}T${creneau.heure}`
  const restantes = heures.restantes
  const peutReserver = restantes > 0

  function confirmer() {
    if (!debut || !moniteur) return
    const choisi = moniteur
    demarrer(async () => {
      const r = await reserverLecon({ eleveId: eleve.id, moniteurId: choisi.id, debut })
      if (!r.ok) {
        toast.error("Réservation impossible", { description: r.erreur })
        return
      }
      setConfirmation(false)
      setHeureChoisie(null)
      setFete((f) => f + 1)
      toast.success("Leçon réservée", {
        description: `${dateCourte(debut)} · ${plageHoraire(debut, 60)} avec ${nomCourt(choisi)}`,
      })
    })
  }

  return (
    <section
      id="reserver"
      aria-labelledby="t-res"
      className="flex min-w-0 flex-[2_1_560px] scroll-mt-28 flex-col gap-6 rounded-carte border border-border bg-surface p-6 shadow-carte"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-lien-fort">
            <CalendarCheck2 aria-hidden="true" className="size-5" />
          </span>
          <div className="flex flex-col">
            <h2 id="t-res" className="text-xl font-extrabold">
              Réserver une leçon
            </h2>
            <span className="text-[13px] font-semibold text-muted-foreground">Semaine du {dateLongue(disponibilites[0].jour).toLowerCase()}</span>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-extrabold",
            peutReserver ? "bg-risque-faible-bg text-risque-faible-fg" : "bg-risque-eleve-bg text-risque-eleve-fg"
          )}
        >
          {restantes} h disponibles sur ton forfait
        </span>
      </div>

      <fieldset>
        <legend className="mb-2.5 text-sm font-extrabold">Moniteur</legend>
        <div className="flex flex-wrap gap-2">
          {[{ id: PREMIER, prenom: "", nom: "", libelle: "Premier disponible" }, ...moniteurs.map((m) => ({ ...m, libelle: nomCourt(m) }))].map(
            (o) => {
              const coche = moniteurChoisi === o.id
              return (
                <Tuile
                  key={o.id}
                  name="moniteur"
                  checked={coche}
                  onChange={() => setMoniteurChoisi(o.id)}
                  className={cn(
                    "flex h-11 items-center gap-2 rounded-full ps-1.5 pe-4 text-sm transition-colors",
                    coche ? "bg-encre font-extrabold text-white" : "border border-input bg-surface font-bold hover:border-ligne-forte"
                  )}
                >
                  {o.id === PREMIER ? (
                    <span className="flex size-8 items-center justify-center rounded-full bg-jaune text-nuit">
                      <Sparkles aria-hidden="true" className="size-4" />
                    </span>
                  ) : (
                    <AvatarInitiales prenom={o.prenom} nom={o.nom} taille="xs" rond className="size-8" />
                  )}
                  {o.libelle}
                </Tuile>
              )
            }
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-sm font-extrabold">Jour</legend>
        <div className="grid grid-cols-5 gap-2">
          {disponibilites.map((d, i) => {
            const coche = i === jourIndex
            const libres = d.creneaux.filter((c) => libresPour(c).length > 0).length
            return (
              <Tuile
                key={d.jour}
                name="jour"
                checked={coche}
                onChange={() => {
                  setJourIndex(i)
                  setHeureChoisie(null)
                }}
                className={cn(
                  "flex h-[88px] flex-col items-center justify-center gap-0.5 rounded-2xl transition-[background-color,box-shadow,transform]",
                  coche
                    ? "bg-primary text-white shadow-[0_12px_24px_-12px_rgb(91_63_217/0.9)]"
                    : "border border-border bg-background hover:-translate-y-0.5 hover:border-ligne-forte"
                )}
              >
                <span className={cn("text-[11px] font-extrabold", coche ? "text-[#E4DDFF]" : "text-muted-foreground")}>
                  {abregeJour(d.jour)}
                </span>
                <span className="text-2xl font-extrabold">{numeroJour(d.jour)}</span>
                <span className={cn("text-[11px] font-bold", coche ? "text-[#E4DDFF]" : "text-muted-foreground")}>
                  {libres} libre{libres > 1 ? "s" : ""}
                </span>
                <span className="sr-only">{dateLongue(d.jour)}</span>
              </Tuile>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-sm font-extrabold">
          Créneaux · {dateLongue(jourChoisi.jour).toLowerCase()}
        </legend>
        {jourChoisi.creneaux.every((c) => libresPour(c).length === 0) ? (
          <EtatVide illustration="route" titre="Plus de créneau ce jour-là" texte="Choisis un autre jour ou inscris-toi sur la liste d'attente." className="py-4" />
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {jourChoisi.creneaux.map((c) => {
              if (libresPour(c).length === 0) {
                return (
                  <span
                    key={c.heure}
                    className="flex h-12 items-center justify-center rounded-xl bg-muted text-[13px] font-semibold text-muted-foreground line-through"
                  >
                    {c.heure}
                    <span className="sr-only"> (complet)</span>
                  </span>
                )
              }
              const coche = c.heure === heureChoisie
              return (
                <Tuile
                  key={c.heure}
                  name="creneau"
                  checked={coche}
                  onChange={() => setHeureChoisie(c.heure)}
                  className={cn(
                    "flex h-12 items-center justify-center rounded-xl text-[15px] font-bold transition-colors",
                    coche ? "text-foreground" : "border border-input bg-surface hover:border-ligne-forte hover:bg-background"
                  )}
                >
                  {coche && (
                    <motion.span
                      layoutId="creneau-choisi"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 500, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-jaune shadow-[inset_0_0_0_2px_var(--encre),0_8px_18px_-8px_rgb(255_193_69/0.9)]"
                    />
                  )}
                  <span className={cn("relative", coche && "font-extrabold")}>{c.heure}</span>
                </Tuile>
              )
            })}
          </div>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-background p-4">
        <div className="min-h-11 text-sm" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={debut ?? "aucun"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-1"
            >
              {debut && moniteur && vehicule ? (
                <>
                  <span className="font-extrabold">
                    {dateCourte(debut)} · {plageHoraire(debut, 60)} · {nomCourt(moniteur)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {vehicule.modele} {vehicule.boite} · annulation gratuite jusqu&apos;à {parametres.delaiAnnulationHeures} h avant
                  </span>
                </>
              ) : (
                <span className="font-semibold text-muted-foreground">Choisis un créneau libre.</span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="h-12 rounded-xl border-dashed border-[#B9A9F5] bg-transparent px-4 font-bold text-lien"
            disabled={donnees.enListeAttente}
            onClick={async () => {
              const r = await inscrireListeAttente(eleve.id)
              if (!r.ok) return void toast.error("Inscription impossible", { description: r.erreur })
              toast.success("Inscrit·e sur la liste d'attente", {
                description: "Tu seras prévenu·e dès qu'un créneau se libère.",
              })
            }}
          >
            <BellPlus aria-hidden="true" /> {donnees.enListeAttente ? "Sur liste d'attente" : "Liste d'attente"}
          </Button>
          <Button
            disabled={!creneau || !peutReserver}
            onClick={() => setConfirmation(true)}
            className="h-12 rounded-xl bg-corail px-6 text-[15px] font-extrabold text-nuit shadow-[0_10px_24px_-10px_rgb(255_107_74/0.9)] hover:bg-[#FF805F]"
          >
            Réserver ce créneau
          </Button>
        </div>
      </div>

      <Dialog open={confirmation} onOpenChange={setConfirmation}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Confirmer la réservation</DialogTitle>
            <DialogDescription>Vérifie les informations avant de valider.</DialogDescription>
          </DialogHeader>
          {debut && moniteur && vehicule && (
            <div className="flex flex-col gap-3 rounded-2xl bg-background p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-primary text-white">
                  <span className="text-[10px] font-extrabold text-[#E4DDFF]">{abregeJour(debut)}</span>
                  <span className="text-xl leading-none font-extrabold">{numeroJour(debut)}</span>
                </span>
                <div className="flex flex-col">
                  <span className="font-extrabold">{dateLongue(debut)}</span>
                  <span className="text-sm text-encre-2">{plageHoraire(debut, 60)}</span>
                </div>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-encre-2">
                <li className="flex items-center gap-2">
                  <AvatarInitiales prenom={moniteur.prenom} nom={moniteur.nom} taille="xs" rond />
                  Moniteur : <strong className="text-foreground">{nomCourt(moniteur)}</strong>
                </li>
                <li className="flex items-center gap-2">
                  <Car aria-hidden="true" className="size-4" /> {vehicule.modele}, boîte {vehicule.boite}
                </li>
                <li className="flex items-center gap-2">
                  <Clock3 aria-hidden="true" className="size-4" /> Il te restera {restantes - 1} h sur ton forfait
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="size-4" /> Annulation gratuite jusqu&apos;à{" "}
                  {parametres.delaiAnnulationHeures} h avant
                </li>
              </ul>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl px-4 font-bold" onClick={() => setConfirmation(false)}>
              Modifier
            </Button>
            <Button className="h-11 rounded-xl bg-corail px-5 font-extrabold text-nuit hover:bg-[#FF805F]"
              onClick={confirmer}
              disabled={enCours}
            >
              {enCours && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
              {enCours ? "Enregistrement…" : "Confirmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Confettis cle={fete} />
    </section>
  )
}
