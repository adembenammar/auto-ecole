import { cn } from "@/lib/utils"

/** Carte blanche : bordure lavande, coins de 20 px, ombres douces en plusieurs niveaux. */
export function Panneau({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-carte border border-border bg-card p-5 shadow-carte transition-shadow duration-300 hover:shadow-carte-survol sm:p-6", className)}
      {...props}
    />
  )
}

export function TitrePanneau({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 className={cn("text-base font-extrabold sm:text-lg", className)} {...props} />
}

export function EnTetePage({
  surtitre,
  titre,
  sousTitre,
  actions,
}: {
  surtitre?: React.ReactNode
  titre: React.ReactNode
  sousTitre?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        {surtitre && <span className="text-sm font-semibold text-muted-foreground">{surtitre}</span>}
        <h1 className="text-[28px] font-extrabold tracking-tight sm:text-[32px]">{titre}</h1>
        {sousTitre && <span className="text-sm font-semibold text-muted-foreground">{sousTitre}</span>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  )
}

/** Note rappelant que le score de préparation aide sans décider (§5.2). */
export function NoteScores({ children }: { children?: React.ReactNode }) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      {children ??
        "Le score de préparation est recalculé après chaque leçon validée. Il aide à décider, il ne décide jamais à votre place."}
    </p>
  )
}
