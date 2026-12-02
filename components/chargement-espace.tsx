import { Loader2 } from "lucide-react"

/** Affiché le temps de vérifier la session à l'ouverture d'un espace. */
export function ChargementEspace() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-background">
      <span className="flex items-center gap-3 text-sm font-bold text-muted-foreground">
        <Loader2 aria-hidden="true" className="size-5 animate-spin text-lien" />
        Ouverture de votre espace…
      </span>
    </div>
  )
}
