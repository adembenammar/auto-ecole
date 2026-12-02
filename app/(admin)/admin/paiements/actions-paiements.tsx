"use client"

import { useState, useTransition } from "react"
import { Loader2, Send } from "lucide-react"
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
import { enregistrerPaiement, relancerPaiement } from "@/lib/actions/gestion"
import { MODES_PAIEMENT, type ModePaiement } from "@/lib/donnees/administratif"
import { CHAMP_SELECT } from "@/lib/styles"

type EleveSimple = { id: string; prenom: string; nom: string; soldeDu: number }

export function EnregistrerPaiement({ eleves, aujourdhui }: { eleves: EleveSimple[]; aujourdhui: string }) {
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()
  const [eleveId, setEleveId] = useState("")
  const solde = eleves.find((e) => e.id === eleveId)?.soldeDu ?? 0

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    demarrer(async () => {
      const r = await enregistrerPaiement({
        eleveId,
        montant: Number(f.get("montant")),
        mode: f.get("mode") as ModePaiement,
        objet: String(f.get("objet") ?? ""),
        date: String(f.get("date") ?? ""),
      })
      if (!r.ok) {
        toast.error("Paiement non enregistré", { description: r.erreur })
        return
      }
      const eleve = eleves.find((x) => x.id === eleveId)
      toast.success("Paiement enregistré", { description: eleve && `${eleve.prenom} ${eleve.nom} · ${f.get("montant")} €` })
      setOuvert(false)
      setEleveId("")
    })
  }

  return (
    <>
      <Button className="h-11 rounded-xl px-4 font-bold" onClick={() => setOuvert(true)}>
        + Enregistrer un paiement
      </Button>
      <Dialog open={ouvert} onOpenChange={setOuvert}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Enregistrer un paiement</DialogTitle>
            <DialogDescription>Le solde de l&apos;élève est mis à jour automatiquement.</DialogDescription>
          </DialogHeader>
          <form id="f-paiement" onSubmit={envoyer} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="p-eleve" className="font-bold">
                Élève
              </Label>
              <select id="p-eleve" required value={eleveId} onChange={(e) => setEleveId(e.target.value)} className={CHAMP_SELECT}>
                <option value="" disabled>
                  Choisir un élève
                </option>
                {eleves.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.prenom} {e.nom}
                    {e.soldeDu > 0 ? ` · solde ${e.soldeDu} €` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-montant" className="font-bold">
                  Montant (€)
                </Label>
                <Input
                  id="p-montant"
                  name="montant"
                  type="number"
                  min={1}
                  step={1}
                  required
                  key={eleveId}
                  defaultValue={solde || undefined}
                  className="h-11 rounded-xl bg-background"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-date" className="font-bold">
                  Date
                </Label>
                <Input
                  id="p-date"
                  name="date"
                  type="date"
                  required
                  max={aujourdhui}
                  defaultValue={aujourdhui}
                  className="h-11 rounded-xl bg-background"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="p-mode" className="font-bold">
                Moyen de paiement
              </Label>
              <select id="p-mode" name="mode" defaultValue="carte" className={CHAMP_SELECT}>
                {Object.entries(MODES_PAIEMENT).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="p-objet" className="font-bold">
                Objet
              </Label>
              <Input
                id="p-objet"
                name="objet"
                required
                maxLength={120}
                placeholder="Échéance 2/3, heures supplémentaires…"
                className="h-11 rounded-xl bg-background"
              />
            </div>
          </form>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="f-paiement" disabled={envoi} className="h-11 rounded-xl px-5 font-extrabold">
              {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function BoutonRelance({ eleveId, prenom }: { eleveId: string; prenom: string }) {
  const [envoi, demarrer] = useTransition()
  const [fait, setFait] = useState(false)
  return (
    <Button
      variant="outline"
      className="h-9 rounded-lg px-3 font-bold"
      disabled={envoi || fait}
      onClick={() =>
        demarrer(async () => {
          const r = await relancerPaiement(eleveId)
          if (!r.ok) {
            toast.error("Relance impossible", { description: r.erreur })
            return
          }
          setFait(true)
          toast.success(`Relance envoyée à ${prenom}`, {
            description: r.local
              ? "Aucun fournisseur d'e-mail configuré : message déposé dans la boîte locale (stockage/boite-envoi)."
              : "Visible dans le journal des envois (Notifications).",
          })
        })
      }
    >
      {envoi ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Send aria-hidden="true" />}
      {fait ? "Relancé" : "Relancer"}
    </Button>
  )
}
