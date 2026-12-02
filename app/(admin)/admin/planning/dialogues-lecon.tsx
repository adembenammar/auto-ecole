"use client"

// Création et déplacement d'une leçon par l'administrateur. Les règles (horaires,
// forfait, chevauchements, absences du moniteur) sont vérifiées par le serveur.
import { useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { creerLecon, deplacerLecon } from "@/lib/actions/lecons"
import { dateCourte, heure, jour, plageHoraire } from "@/lib/dates"
import { CHAMP_SELECT } from "@/lib/styles"

type Personne = { id: string; prenom: string; nom: string }
type EleveSimple = Personne & { moniteurReferentId: string }

function Champ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="font-bold">
        {label}
      </Label>
      {children}
    </div>
  )
}

export function NouvelleLecon({
  eleves,
  moniteurs,
  jourDefaut,
  dureeDefaut,
  libelle = "+ Nouvelle leçon",
  className = "h-11 rounded-xl px-4 font-bold shadow-[0_10px_24px_-10px_rgb(91_63_217/0.8)]",
}: {
  eleves: EleveSimple[]
  moniteurs: Personne[]
  jourDefaut: string
  dureeDefaut: number
  libelle?: string
  className?: string
}) {
  // Un seul élève proposé (fiche élève) : il est présélectionné, avec son moniteur référent.
  const seul = eleves.length === 1 ? eleves[0] : null
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()
  const [eleveId, setEleveId] = useState(seul?.id ?? "")
  const [moniteurId, setMoniteurId] = useState(seul?.moniteurReferentId ?? moniteurs[0]?.id ?? "")

  function choisirEleve(id: string) {
    setEleveId(id)
    // Moniteur référent proposé par défaut
    const referent = eleves.find((e) => e.id === id)?.moniteurReferentId
    if (referent) setMoniteurId(referent)
  }

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const debut = `${f.get("date")}T${f.get("heure")}`
    demarrer(async () => {
      const r = await creerLecon({
        eleveId,
        moniteurId,
        debut,
        dureeMin: Number(f.get("duree")),
        lieuRdv: String(f.get("lieu") || "RDV agence"),
      })
      if (!r.ok) {
        toast.error("Leçon non créée", { description: r.erreur })
        return
      }
      const eleve = eleves.find((x) => x.id === eleveId)
      toast.success("Leçon planifiée", {
        description: `${eleve?.prenom} ${eleve?.nom} · ${dateCourte(debut)} · ${plageHoraire(debut, Number(f.get("duree")))}`,
      })
      setOuvert(false)
      setEleveId(seul?.id ?? "")
    })
  }

  return (
    <>
      <Button className={className} onClick={() => setOuvert(true)}>
        {libelle}
      </Button>
      <Dialog open={ouvert} onOpenChange={setOuvert}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Nouvelle leçon</DialogTitle>
            <DialogDescription>Le véhicule du moniteur est attribué automatiquement.</DialogDescription>
          </DialogHeader>
          <form id="f-lecon" onSubmit={envoyer} className="flex flex-col gap-4">
            <Champ id="nl-eleve" label="Élève">
              <select id="nl-eleve" required value={eleveId} onChange={(e) => choisirEleve(e.target.value)} className={CHAMP_SELECT}>
                <option value="" disabled>
                  Choisir un élève
                </option>
                {eleves.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.prenom} {e.nom}
                  </option>
                ))}
              </select>
            </Champ>
            <Champ id="nl-moniteur" label="Moniteur">
              <select id="nl-moniteur" required value={moniteurId} onChange={(e) => setMoniteurId(e.target.value)} className={CHAMP_SELECT}>
                {moniteurs.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.prenom} {m.nom}
                  </option>
                ))}
              </select>
            </Champ>
            <div className="grid grid-cols-2 gap-3">
              <Champ id="nl-date" label="Date">
                <Input id="nl-date" name="date" type="date" required min={jourDefaut} defaultValue={jourDefaut} className="h-11 rounded-xl bg-background" />
              </Champ>
              <Champ id="nl-heure" label="Heure">
                <Input id="nl-heure" name="heure" type="time" required step={900} defaultValue="14:00" className="h-11 rounded-xl bg-background" />
              </Champ>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Champ id="nl-duree" label="Durée">
                <select id="nl-duree" name="duree" defaultValue={dureeDefaut} className={CHAMP_SELECT}>
                  {[45, 60, 90, 120].map((d) => (
                    <option key={d} value={d}>
                      {d} min
                    </option>
                  ))}
                </select>
              </Champ>
              <Champ id="nl-lieu" label="Lieu de rendez-vous">
                <Input id="nl-lieu" name="lieu" maxLength={80} defaultValue="RDV agence" className="h-11 rounded-xl bg-background" />
              </Champ>
            </div>
          </form>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="f-lecon" disabled={envoi} className="h-11 rounded-xl px-5 font-extrabold">
              {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
              Planifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function DeplacerLecon({
  lecon,
  moniteurs,
  onDeplacee,
}: {
  lecon: { id: string; debut: string; dureeMin: number; moniteurId: string; eleve: Personne }
  moniteurs: Personne[]
  onDeplacee?: () => void
}) {
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const debut = `${f.get("date")}T${f.get("heure")}`
    demarrer(async () => {
      const r = await deplacerLecon({ leconId: lecon.id, debut, moniteurId: String(f.get("moniteur")) })
      if (!r.ok) {
        toast.error("Déplacement impossible", { description: r.erreur })
        return
      }
      toast.success(`Leçon de ${lecon.eleve.prenom} déplacée`, {
        description: `${dateCourte(debut)} · ${plageHoraire(debut, lecon.dureeMin)}. L'élève est prévenu·e.`,
      })
      setOuvert(false)
      onDeplacee?.()
    })
  }

  return (
    <>
      <Button variant="outline" className="h-11 rounded-xl px-4 font-bold" onClick={() => setOuvert(true)}>
        Déplacer
      </Button>
      <Dialog open={ouvert} onOpenChange={setOuvert}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Déplacer la leçon</DialogTitle>
            <DialogDescription>
              {lecon.eleve.prenom} {lecon.eleve.nom} · actuellement {dateCourte(lecon.debut)} à {heure(lecon.debut)}
            </DialogDescription>
          </DialogHeader>
          <form id="f-deplacer" onSubmit={envoyer} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Champ id="dl-date" label="Nouvelle date">
                <Input id="dl-date" name="date" type="date" required defaultValue={jour(lecon.debut)} className="h-11 rounded-xl bg-background" />
              </Champ>
              <Champ id="dl-heure" label="Heure">
                <Input id="dl-heure" name="heure" type="time" required step={900} defaultValue={heure(lecon.debut)} className="h-11 rounded-xl bg-background" />
              </Champ>
            </div>
            <Champ id="dl-moniteur" label="Moniteur">
              <select id="dl-moniteur" name="moniteur" defaultValue={lecon.moniteurId} className={CHAMP_SELECT}>
                {moniteurs.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.prenom} {m.nom}
                  </option>
                ))}
              </select>
            </Champ>
          </form>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="f-deplacer" disabled={envoi} className="h-11 rounded-xl px-5 font-extrabold">
              {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
              Déplacer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
