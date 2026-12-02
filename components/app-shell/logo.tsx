import Link from "next/link"

import { cn } from "@/lib/utils"

/** Pictogramme : un volant stylisé dont la branche basse évoque une route. */
export function PictoLogo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-jaune text-nuit shadow-[inset_0_-2px_0_rgb(27_20_70/0.18)]",
        className
      )}
    >
      <svg viewBox="0 0 32 32" className="size-[78%]" fill="none">
        <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="3.2" />
        <circle cx="16" cy="16" r="3.4" fill="currentColor" />
        <path d="M5.2 13.6 C9.5 12 22.5 12 26.8 13.6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M16 19.4 V27" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M16 21.6 V25.4" stroke="#FFC145" strokeWidth="1.1" strokeLinecap="round" strokeDasharray="1.6 1.4" />
      </svg>
    </span>
  )
}

export function Logo({
  sousTitre,
  href = "/",
  surFond = "sombre",
}: {
  sousTitre?: string
  href?: string
  /** Couleur du fond sur lequel le logo est posé */
  surFond?: "sombre" | "clair"
}) {
  const clair = surFond === "clair"
  return (
    <Link
      href={href}
      className={cn(
        "group/logo flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3",
        clair ? "text-foreground focus-visible:ring-ring/50" : "text-white focus-visible:ring-jaune"
      )}
    >
      <PictoLogo className="transition-transform duration-500 ease-out group-hover/logo:-rotate-[30deg] group-hover/logo:scale-110" />
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-extrabold tracking-tight">
          Auto<span className="text-corail">-</span>école
        </span>
        {sousTitre && (
          <span className={cn("text-xs", clair ? "text-muted-foreground" : "text-[#B4AEDB]")}>{sousTitre}</span>
        )}
      </span>
    </Link>
  )
}
