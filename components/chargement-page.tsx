import { Skeleton } from "@/components/ui/skeleton"

/**
 * Squelette affiché instantanément lors d'une navigation vers une page d'espace,
 * le temps que le serveur vérifie la session et envoie le contenu (loading.tsx).
 */
export function ChargementPage() {
  return (
    <div aria-busy="true" aria-label="Chargement" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28 rounded-carte bg-surface" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-carte bg-surface" />
    </div>
  )
}
