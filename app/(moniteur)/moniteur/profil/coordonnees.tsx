"use client"

import { useTransition } from "react"
import { Car, Loader2, Mail, Phone } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { enregistrerCoordonnees } from "@/lib/actions/moniteurs"

export function Coordonnees({
  moniteurId,
  telephone,
  email,
  vehicule,
}: {
  moniteurId: string
  telephone: string
  email: string
  vehicule: string
}) {
  const [envoi, demarrer] = useTransition()

  function enregistrer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    demarrer(async () => {
      const r = await enregistrerCoordonnees(moniteurId, {
        telephone: String(f.get("tel") ?? ""),
        email: String(f.get("mail") ?? ""),
      })
      if (r.ok) toast.success("Coordonnées mises à jour")
      else toast.error("Coordonnées non enregistrées", { description: r.erreur })
    })
  }

  const champs = [
    { id: "tel", label: "Téléphone", valeur: telephone, icone: Phone, type: "tel" },
    { id: "mail", label: "E-mail", valeur: email, icone: Mail, type: "email" },
  ]

  return (
    <form onSubmit={enregistrer} className="flex flex-col gap-4">
      {champs.map(({ id, label, valeur, icone: Icone, type }) => (
        <div key={id} className="flex flex-col gap-2">
          <Label htmlFor={id} className="text-sm font-bold">
            {label}
          </Label>
          <div className="relative flex items-center">
            <Icone aria-hidden="true" className="pointer-events-none absolute start-3.5 size-4 text-muted-foreground" />
            <Input id={id} name={id} type={type} required defaultValue={valeur} className="h-11 rounded-xl bg-background ps-10" />
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <Label htmlFor="veh" className="text-sm font-bold">
          Véhicule habituel
        </Label>
        <div className="relative flex items-center">
          <Car aria-hidden="true" className="pointer-events-none absolute start-3.5 size-4 text-muted-foreground" />
          <Input id="veh" defaultValue={vehicule} readOnly className="h-11 rounded-xl bg-background ps-10" />
        </div>
        <span className="text-xs text-muted-foreground">Attribué par l&apos;auto-école.</span>
      </div>
      <Button type="submit" disabled={envoi} className="mt-2 h-11 self-start rounded-xl px-5 font-bold">
        {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
        Enregistrer
      </Button>
    </form>
  )
}
