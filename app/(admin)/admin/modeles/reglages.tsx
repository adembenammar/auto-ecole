"use client"

import { useState, useTransition } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { Panneau, TitrePanneau } from "@/components/ui-maison"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { enregistrerReglagesML } from "@/lib/actions/parametres"
import { recalculerScores } from "@/lib/actions/predictions"
import { Button } from "@/components/ui/button"

// Réglages du module prédictif, enregistrés en base dès qu'ils changent.

async function sauver(reglage: Parameters<typeof enregistrerReglagesML>[0], message: string) {
  const r = await enregistrerReglagesML(reglage)
  if (r.ok) toast.success(message)
  else toast.error("Réglage non enregistré", { description: r.erreur })
  return r.ok
}

export function InterrupteurModule({ actif }: { actif: boolean }) {
  const [valeur, setValeur] = useState(actif)
  return (
    <Label
      htmlFor="module-ml"
      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-bold shadow-carte"
    >
      <Switch
        id="module-ml"
        checked={valeur}
        onCheckedChange={async (v) => {
          setValeur(v)
          if (!(await sauver({ moduleMLActif: v }, v ? "Module prédictif activé" : "Module prédictif désactivé"))) setValeur(!v)
        }}
      />
      Module prédictif {valeur ? "activé" : "désactivé"}
    </Label>
  )
}

/** Affichage aux élèves de leur estimation (score et heures restantes). */
export function ReglageEstimation({ actif }: { actif: boolean }) {
  const [estimation, setEstimation] = useState(actif)
  return (
    <Panneau aria-labelledby="t-affichage" className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
      <TitrePanneau id="t-affichage" className="sm:text-[17px]">Affichage</TitrePanneau>
      <Label htmlFor="estimation" className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <Checkbox
          id="estimation"
          checked={estimation}
          onCheckedChange={(v) => {
            setEstimation(v === true)
            void sauver(
              { afficherEstimationEleve: v === true },
              v === true ? "Estimation affichée aux élèves" : "Estimation masquée aux élèves"
            )
          }}
          className="size-5"
        />
        Afficher aux élèves leur estimation de préparation et d&apos;heures restantes
      </Label>
      <span className="text-xs text-muted-foreground">
        L&apos;administrateur et le moniteur voient toujours le score ; l&apos;élève seulement si cette case est cochée.
      </span>
    </Panneau>
  )
}

/** Recalcule tout de suite les scores de préparation via le service ML (sinon chaque nuit). */
export function BoutonRecalcul() {
  const [envoi, demarrer] = useTransition()
  return (
    <Button
      variant="outline"
      className="h-11 rounded-xl bg-surface px-4 font-bold"
      disabled={envoi}
      onClick={() =>
        demarrer(async () => {
          const r = await recalculerScores()
          if (!r.ok) toast.error("Recalcul impossible", { description: r.erreur })
          else toast.success("Scores recalculés", { description: `${r.eleves} élèves · modèle M2 v${r.version}` })
        })
      }
    >
      {envoi ? <Loader2 aria-hidden="true" className="animate-spin" /> : <RefreshCw aria-hidden="true" />}
      Recalculer les scores
    </Button>
  )
}
