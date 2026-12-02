"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { BellRing, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

/** Déclenche à la main l'envoi des rappels de la veille (sinon fait par la tâche planifiée). */
export function EnvoiRappels() {
  const [envoi, demarrer] = useTransition()
  const router = useRouter()
  return (
    <Button
      className="h-11 rounded-xl px-4 font-bold"
      disabled={envoi}
      onClick={() =>
        demarrer(async () => {
          const r = await fetch("/api/taches/rappels", { method: "POST" })
          if (!r.ok) {
            toast.error("Envoi impossible", { description: await r.text() })
            return
          }
          const b = (await r.json()) as { lecons?: number; envoyes: number; locaux?: number; echecs?: number; raison?: string }
          if (b.raison) toast.info("Aucun rappel envoyé", { description: b.raison })
          else
            toast.success(`${b.lecons} leçon(s) demain`, {
              description: `${b.envoyes} envoyé(s), ${b.locaux} en boîte locale, ${b.echecs} échec(s). Les élèves déjà rappelés aujourd'hui sont ignorés.`,
            })
          router.refresh()
        })
      }
    >
      {envoi ? <Loader2 aria-hidden="true" className="animate-spin" /> : <BellRing aria-hidden="true" />}
      Envoyer les rappels de demain
    </Button>
  )
}
