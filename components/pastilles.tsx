import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { niveauPreparation, type NiveauPreparation } from "@/lib/risque"

// Le niveau n'est jamais signalé par la couleur seule (WCAG, §6) :
// chaque pastille porte un symbole ET un libellé. Avec `facteurs`, une
// infobulle (survol ou focus clavier) affiche les 3 facteurs principaux (F-76).

const STYLES = {
  eleve: "bg-risque-eleve-bg text-risque-eleve-fg",
  moyen: "bg-risque-moyen-bg text-risque-moyen-fg",
  faible: "bg-risque-faible-bg text-risque-faible-fg",
} as const

type Base = {
  className?: string
  /** Afficher le pourcentage après le libellé */
  avecScore?: boolean
  /** Facteurs principaux affichés en infobulle */
  facteurs?: string[]
  /** Titre de l'infobulle */
  titreFacteurs?: string
}

export function Pastille({
  ton,
  symbole,
  children,
  className,
  facteurs,
  titreFacteurs = "Facteurs principaux",
}: {
  ton: keyof typeof STYLES
  symbole: string
  children: React.ReactNode
  className?: string
  facteurs?: string[]
  titreFacteurs?: string
}) {
  const classes = cn(
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold whitespace-nowrap",
    STYLES[ton],
    className
  )
  const contenu = (
    <>
      <span aria-hidden="true">{symbole}</span>
      {children}
    </>
  )
  if (!facteurs?.length) return <span className={classes}>{contenu}</span>

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className={cn(
            classes,
            "cursor-help outline-none focus-visible:ring-3 focus-visible:ring-ring/50 decoration-dotted underline-offset-2 hover:underline"
          )}
        >
          {contenu}
          <span className="sr-only">. {titreFacteurs} : {facteurs.join(" ; ")}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent
        side="top"
        sideOffset={6}
        className="block max-w-[260px] rounded-xl bg-encre px-3.5 py-3 text-white shadow-flottante"
      >
        <span className="mb-1.5 block text-[11px] font-extrabold tracking-wide text-jaune uppercase">
          {titreFacteurs}
        </span>
        <ul className="flex flex-col gap-1">
          {facteurs.slice(0, 3).map((f) => (
            <li key={f} className="flex gap-2 text-xs leading-snug font-medium">
              <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-jaune" />
              {f}
            </li>
          ))}
        </ul>
      </TooltipContent>
    </Tooltip>
  )
}

const PREPARATION: Record<
  NiveauPreparation,
  { ton: keyof typeof STYLES; symbole: string; libelle: string }
> = {
  pret: { ton: "faible", symbole: "●", libelle: "Prêt" },
  moyen: { ton: "moyen", symbole: "◆", libelle: "Moyen" },
  faible: { ton: "eleve", symbole: "▲", libelle: "Faible" },
}

export function PastillePreparation({
  score,
  avecScore = true,
  className,
  facteurs,
  titreFacteurs = "Ce qui pèse le plus",
}: Base & { score: number }) {
  const { ton, symbole, libelle } = PREPARATION[niveauPreparation(score)]
  return (
    <Pastille ton={ton} symbole={symbole} className={className} facteurs={facteurs} titreFacteurs={titreFacteurs}>
      {libelle}
      {avecScore && ` · ${score} %`}
    </Pastille>
  )
}
