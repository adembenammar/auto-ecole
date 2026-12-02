import { Skeleton } from "@/components/ui/skeleton"

export default function Chargement() {
  return (
    <div aria-busy="true" aria-label="Chargement des leçons du jour" className="flex flex-col gap-6">
      <Skeleton className="h-[132px] rounded-carte bg-primary/20" />
      <div className="flex flex-wrap gap-6">
        <div className="flex flex-[1_1_480px] flex-col gap-3">
          <Skeleton className="h-6 w-48" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[92px] rounded-carte bg-surface" />
          ))}
        </div>
        <Skeleton className="h-[560px] flex-[1_1_420px] rounded-carte bg-surface" />
      </div>
    </div>
  )
}
