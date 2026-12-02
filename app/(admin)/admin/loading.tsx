import { Skeleton } from "@/components/ui/skeleton"

export default function Chargement() {
  return (
    <div aria-busy="true" aria-label="Chargement" className="flex flex-col gap-6">
      <Skeleton className="h-16 w-72 max-w-full" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-44 rounded-carte bg-surface" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-carte bg-surface" />
        <Skeleton className="h-72 rounded-carte bg-surface" />
      </div>
      <Skeleton className="h-96 rounded-carte bg-surface" />
    </div>
  )
}
