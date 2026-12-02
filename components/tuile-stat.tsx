import type { LucideIcon } from "lucide-react"

import { CompteurAnime } from "@/components/compteur-anime"
import { cn } from "@/lib/utils"

const TONS = {
  violet: "bg-accent text-lien-fort",
  corail: "bg-doux-rouge text-doux-rouge-texte",
  jaune: "bg-doux-jaune text-doux-jaune-texte",
  menthe: "bg-doux-vert text-doux-vert-texte",
}

/** Petite tuile chiffrée : icône colorée, compteur animé, libellé. */
export function TuileStat({
  icone: Icone,
  valeur,
  suffixe = "",
  decimales = 0,
  libelle,
  detail,
  ton = "violet",
}: {
  icone: LucideIcon
  valeur: number
  suffixe?: string
  decimales?: number
  libelle: string
  detail?: string
  ton?: keyof typeof TONS
}) {
  return (
      <div className="group flex h-full items-center gap-4 rounded-carte border border-border bg-surface p-5 shadow-carte transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-carte-survol">
        <span
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6",
            TONS[ton]
          )}
        >
          <Icone aria-hidden="true" className="size-6" />
        </span>
        <div className="flex min-w-0 flex-col">
          <CompteurAnime valeur={valeur} suffixe={suffixe} decimales={decimales} className="text-2xl font-extrabold tracking-tight" />
          <span className="text-sm font-bold text-encre-2">{libelle}</span>
          {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
        </div>
      </div>
  )
}
