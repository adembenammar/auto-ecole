"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "sonner"

import { Label } from "@/components/ui/label"
import { enregistrerPreference } from "@/lib/actions/moniteurs"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

const THEMES: { valeur: string; libelle: string; icone: LucideIcon; apercu: string }[] = [
  { valeur: "light", libelle: "Clair", icone: Sun, apercu: "bg-[#F7F5FF]" },
  { valeur: "dark", libelle: "Sombre", icone: Moon, apercu: "bg-[#0E0A24]" },
  { valeur: "system", libelle: "Système", icone: Monitor, apercu: "bg-gradient-to-r from-[#F7F5FF] to-[#0E0A24]" },
]

/** Apparence (thème) et préférences de notification. */
export function PreferencesCompte({
  notifications,
  moniteurId,
}: {
  notifications: { id: string; libelle: string; actif: boolean }[]
  moniteurId?: string
}) {
  const { theme, setTheme } = useTheme()
  const [monte, setMonte] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- le thème n'est connu qu'après le montage
  useEffect(() => setMonte(true), [])

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-base font-extrabold">Apparence</legend>
        <div className="grid grid-cols-3 gap-3">
          {THEMES.map(({ valeur, libelle, icone: Icone, apercu }) => {
            const coche = monte && theme === valeur
            return (
              <label
                key={valeur}
                className={cn(
                  "relative flex cursor-pointer flex-col gap-2 rounded-2xl border p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  coche ? "border-primary" : "border-border hover:border-ligne-forte"
                )}
              >
                <input type="radio" name="theme" checked={coche} onChange={() => setTheme(valeur)} className="sr-only" />
                {coche && (
                  <motion.span
                    layoutId="theme-choisi"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl ring-2 ring-primary"
                    transition={{ type: "spring", stiffness: 500, damping: 34 }}
                  />
                )}
                <span aria-hidden="true" className={cn("h-14 rounded-xl border border-border", apercu)} />
                <span className="flex items-center gap-1.5 text-sm font-bold">
                  <Icone aria-hidden="true" className="size-4" /> {libelle}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-2 text-base font-extrabold">Notifications</legend>
        {notifications.map((n) => (
          <Interrupteur key={n.id} {...n} moniteurId={moniteurId} />
        ))}
      </fieldset>
    </div>
  )
}

function Interrupteur({ id, libelle, actif, moniteurId }: { id: string; libelle: string; actif: boolean; moniteurId?: string }) {
  const [v, setV] = useState(actif)
  return (
    <Label htmlFor={id} className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl px-2 text-sm font-semibold hover:bg-background">
      {libelle}
      <Switch
        id={id}
        checked={v}
        onCheckedChange={async (x) => {
          setV(x)
          if (moniteurId) {
            const r = await enregistrerPreference(moniteurId, id, x)
            if (!r.ok) {
              setV(!x)
              toast.error("Préférence non enregistrée")
              return
            }
          }
          toast.success(x ? "Notification activée" : "Notification désactivée", { description: libelle })
        }}
      />
    </Label>
  )
}
