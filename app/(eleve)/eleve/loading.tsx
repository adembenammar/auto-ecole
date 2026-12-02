import { Skeleton } from "@/components/ui/skeleton"

export default function Chargement() {
  return (
    <div aria-busy="true" aria-label="Chargement de ton espace" className="flex flex-col gap-6">
      <Skeleton className="h-12 w-80 max-w-full" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
        <Skeleton className="h-60 rounded-carte bg-primary/20" />
        <Skeleton className="h-60 rounded-carte bg-surface" />
        <Skeleton className="h-60 rounded-carte bg-surface" />
      </div>
      <div className="flex flex-wrap gap-6">
        <Skeleton className="h-[520px] flex-[2_1_560px] rounded-carte bg-surface" />
        <Skeleton className="h-[520px] flex-[1_1_300px] rounded-carte bg-surface" />
      </div>
    </div>
  )
}
