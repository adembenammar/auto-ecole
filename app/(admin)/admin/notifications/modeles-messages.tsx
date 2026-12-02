"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Bell, Mail, MessageSquareText } from "lucide-react"
import { toast } from "sonner"

import { Switch } from "@/components/ui/switch"
import { basculerModeleMessage } from "@/lib/actions/gestion"
import type { ModeleMessage } from "@/lib/donnees/administratif"
import { cn } from "@/lib/utils"

const CANAUX = {
  email: { libelle: "E-mail", icone: Mail, style: "bg-accent text-lien-fort" },
  sms: { libelle: "SMS", icone: MessageSquareText, style: "bg-doux-vert text-doux-vert-texte" },
  notification: { libelle: "Notification", icone: Bell, style: "bg-doux-jaune text-doux-jaune-texte" },
}

/** Met en valeur les variables {prénom}, {heure}… du modèle. */
function Apercu({ texte }: { texte: string }) {
  return (
    <p className="text-sm leading-relaxed text-encre-2">
      {texte.split(/(\{[^}]+\})/).map((morceau, i) =>
        morceau.startsWith("{") ? (
          <span key={i} className="rounded-md bg-accent px-1 font-bold text-lien-fort">
            {morceau}
          </span>
        ) : (
          <span key={i}>{morceau}</span>
        )
      )}
    </p>
  )
}

export function ModelesMessages({ modeles }: { modeles: ModeleMessage[] }) {
  const [actifs, setActifs] = useState(() => Object.fromEntries(modeles.map((m) => [m.id, m.actif])))
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {modeles.map((m, i) => {
        const canal = CANAUX[m.canal]
        const Icone = canal.icone
        const actif = actifs[m.id]
        return (
          <motion.li
            key={m.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              "flex flex-col gap-3 rounded-carte border bg-surface p-5 shadow-carte transition-[opacity,box-shadow,border-color] duration-300 hover:shadow-carte-survol",
              actif ? "border-border" : "border-dashed border-ligne-forte opacity-70"
            )}
          >
            <div className="flex items-start gap-3">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", canal.style)}>
                <Icone aria-hidden="true" className="size-5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-extrabold">{m.nom}</span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {canal.libelle} · {m.moment}
                </span>
              </div>
              <Switch
                checked={actif}
                aria-label={`${actif ? "Désactiver" : "Activer"} « ${m.nom} »`}
                onCheckedChange={async (v) => {
                  setActifs((a) => ({ ...a, [m.id]: v }))
                  const r = await basculerModeleMessage(m.id, v)
                  if (r.ok) toast.success(`« ${m.nom} » ${v ? "activé" : "désactivé"}`)
                  else {
                    setActifs((a) => ({ ...a, [m.id]: !v }))
                    toast.error("Modification non enregistrée")
                  }
                }}
              />
            </div>
            <Apercu texte={m.texte} />
          </motion.li>
        )
      })}
    </ul>
  )
}
