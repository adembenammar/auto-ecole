"use client"

import { useState } from "react"
import { ThumbsDown, ThumbsUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { enregistrerRetourPrediction } from "@/lib/actions/predictions"

/** F-77 : retour de l'utilisateur sur une prédiction, enregistré en base. */
export function RetourPrediction({ cible }: { cible?: string }) {
  const [etat, setEtat] = useState<"question" | "choix" | "merci">("question")

  function repondre(utile: boolean) {
    setEtat("merci")
    void enregistrerRetourPrediction({ utile, cible })
  }

  if (etat === "merci") {
    return (
      <span role="status" className="flex h-9 items-center text-[13px] font-semibold text-muted-foreground">
        Merci pour votre retour
      </span>
    )
  }
  if (etat === "choix") {
    return (
      <div role="group" aria-label="Cette prédiction était-elle utile ?" className="flex gap-2">
        <Button variant="outline" className="h-9 px-3 font-semibold" onClick={() => repondre(true)}>
          <ThumbsUp aria-hidden="true" /> Utile
        </Button>
        <Button variant="outline" className="h-9 px-3 font-semibold" onClick={() => repondre(false)}>
          <ThumbsDown aria-hidden="true" /> Pas utile
        </Button>
      </div>
    )
  }
  return (
    <Button variant="outline" className="h-9 px-3 font-semibold text-encre-2" onClick={() => setEtat("choix")}>
      Prédiction utile ?
    </Button>
  )
}
