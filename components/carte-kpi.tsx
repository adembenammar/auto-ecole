import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"

import { CompteurAnime } from "@/components/compteur-anime"
import { Inclinaison } from "@/components/inclinaison"
import { Sparkline } from "@/components/graphiques/sparkline"
import { cn } from "@/lib/utils"

const THEMES = {
  violet: { fond: "bg-primary text-white", sous: "text-[#E4DDFF]", pastille: "bg-jaune text-nuit", trait: "#FFC145", badge: "bg-white/15 text-white" },
  corail: { fond: "bg-corail text-nuit", sous: "text-[#3A1408]", pastille: "bg-white text-[#C2391C]", trait: "#1B1446", badge: "bg-encre/10 text-foreground" },
  jaune: { fond: "bg-jaune text-nuit", sous: "text-[#4A3500]", pastille: "bg-encre text-jaune", trait: "#5B3FD9", badge: "bg-encre/10 text-foreground" },
  nuit: { fond: "bg-encre text-white dark:bg-gradient-to-br dark:from-[#2B2170] dark:to-[#140F38]", sous: "text-sidebar-foreground", pastille: "bg-menthe text-nuit", trait: "#2EC4A0", badge: "bg-white/10 text-white" },
}

/** Indicateur clé : compteur animé, mini-courbe et variation fléchée. */
export function CarteKpi({
  titre,
  valeur,
  decimales = 0,
  suffixe = "",
  serie,
  variation,
  libelleVariation,
  bonneTendance,
  detail,
  icone: Icone,
  theme,
}: {
  titre: string
  valeur: number
  decimales?: number
  suffixe?: string
  serie: number[]
  /** Variation affichée, ex. « +6 % » */
  variation: string
  libelleVariation: string
  /** La variation va-t-elle dans le bon sens ? */
  bonneTendance: boolean
  detail: string
  icone: LucideIcon
  theme: keyof typeof THEMES
}) {
  const t = THEMES[theme]
  const hausse = !variation.startsWith("−") && !variation.startsWith("-")
  const Fleche = hausse ? ArrowUpRight : ArrowDownRight
  return (
    <Inclinaison className="h-full rounded-carte">
      <div
        className={cn(
          "group relative flex h-full flex-col gap-2 overflow-hidden rounded-carte p-5 shadow-carte transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-carte-survol",
          t.fond
        )}
      >
        <div aria-hidden="true" className="absolute -top-10 -right-10 size-32 rounded-full bg-white/10 blur-xl" />
        <div className="relative flex items-center justify-between">
          <span className={cn("text-[13px] font-bold", t.sous)}>{titre}</span>
          <span className={cn("flex size-9 items-center justify-center rounded-xl transition-transform group-hover:scale-110", t.pastille)}>
            <Icone aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
          </span>
        </div>
        <div className="relative flex items-end justify-between gap-2">
          <CompteurAnime
            valeur={valeur}
            decimales={decimales}
            suffixe={suffixe}
            className="text-[34px] leading-none font-extrabold tracking-tight"
          />
          <span
            className={cn("mb-1 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-extrabold", t.badge)}
            title={libelleVariation}
          >
            <Fleche aria-hidden="true" className="size-3.5" strokeWidth={2.6} />
            {variation}
            <span className="sr-only">
              {" "}
              {libelleVariation}, {bonneTendance ? "en amélioration" : "en dégradation"}
            </span>
          </span>
        </div>
        <div className="relative -mx-1">
          <Sparkline valeurs={serie} couleur={t.trait} />
        </div>
        <span className={cn("relative text-[13px] font-semibold", t.sous)}>{detail}</span>
      </div>
    </Inclinaison>
  )
}
