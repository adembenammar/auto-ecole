import { cn } from "@/lib/utils"

export type Illustration = "calendrier" | "voiture" | "trophee" | "dossier" | "recherche" | "route"

/** Illustrations simples aux couleurs de la palette (décoratives). */
function Dessin({ type }: { type: Illustration }) {
  const fond = <circle cx="80" cy="62" r="54" className="fill-muted" />
  switch (type) {
    case "voiture":
      return (
        <>
          {fond}
          <path d="M20 100 H140" className="stroke-ligne-forte" strokeWidth="3" strokeDasharray="10 8" strokeLinecap="round" />
          <path d="M34 78 C34 68 42 65 52 64 L64 50 C68 46 73 44 80 44 H104 C110 44 115 47 119 52 L128 64 C140 65 146 70 146 78 V84 H34 Z" fill="#5B3FD9" />
          <path d="M70 52 H90 V63 H60 Z M96 52 H108 C112 52 114 54 117 57 L121 63 H96 Z" className="fill-surface" opacity="0.9" />
          <circle cx="62" cy="84" r="10" fill="#1B1446" />
          <circle cx="62" cy="84" r="4" fill="#FFC145" />
          <circle cx="122" cy="84" r="10" fill="#1B1446" />
          <circle cx="122" cy="84" r="4" fill="#FFC145" />
          <circle cx="138" cy="72" r="3" fill="#FFC145" />
          <circle cx="130" cy="26" r="9" fill="#FF6B4A" opacity="0.9" />
        </>
      )
    case "trophee":
      return (
        <>
          {fond}
          <path d="M58 34 H102 V54 C102 68 92 76 80 76 C68 76 58 68 58 54 Z" fill="#FFC145" />
          <path d="M58 40 H46 C46 52 52 58 60 58 M102 40 H114 C114 52 108 58 100 58" className="stroke-encre-2" strokeWidth="4" strokeLinecap="round" />
          <rect x="74" y="76" width="12" height="12" fill="#FFC145" />
          <rect x="62" y="88" width="36" height="9" rx="4" fill="#1B1446" />
          <path d="M80 44 L83 50 L90 51 L85 56 L86 63 L80 60 L74 63 L75 56 L70 51 L77 50 Z" fill="#FF6B4A" />
          <circle cx="36" cy="30" r="4" fill="#2EC4A0" />
          <circle cx="128" cy="36" r="5" fill="#5B3FD9" />
          <circle cx="124" cy="96" r="3" fill="#FF6B4A" />
        </>
      )
    case "dossier":
      return (
        <>
          {fond}
          <path d="M40 40 C40 36 43 34 46 34 H66 L74 42 H114 C118 42 120 44 120 48 V92 C120 96 118 98 114 98 H46 C43 98 40 96 40 92 Z" fill="#5B3FD9" />
          <rect x="52" y="48" width="56" height="40" rx="4" className="fill-surface" />
          <rect x="60" y="57" width="34" height="5" rx="2.5" className="fill-ligne-forte" />
          <rect x="60" y="67" width="24" height="5" rx="2.5" className="fill-ligne-forte" />
          <circle cx="112" cy="90" r="14" fill="#2EC4A0" />
          <path d="M105 90 L110 95 L119 85" stroke="#1B1446" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case "recherche":
      return (
        <>
          {fond}
          <circle cx="72" cy="56" r="26" className="fill-surface stroke-ligne-forte" strokeWidth="4" />
          <circle cx="72" cy="56" r="17" fill="#5B3FD9" opacity="0.15" />
          <path d="M91 75 L116 100" stroke="#1B1446" strokeWidth="9" strokeLinecap="round" />
          <path d="M64 50 C66 45 71 43 76 44" stroke="#5B3FD9" strokeWidth="4" strokeLinecap="round" />
          <circle cx="126" cy="30" r="8" fill="#FFC145" />
          <circle cx="32" cy="94" r="5" fill="#FF6B4A" />
        </>
      )
    case "route":
      return (
        <>
          {fond}
          <path d="M66 112 L76 20 H84 L94 112 Z" fill="#1B1446" />
          <path d="M80 26 V36 M80 48 V60 M80 72 V86 M80 98 V108" stroke="#FFC145" strokeWidth="3" strokeLinecap="round" />
          <rect x="104" y="30" width="5" height="44" rx="2" className="fill-encre-2" />
          <path d="M106.5 12 L126 32 L106.5 52 L87 32 Z" fill="#FFC145" stroke="#1B1446" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="40" cy="44" r="10" fill="#2EC4A0" />
          <rect x="38" y="52" width="4" height="22" rx="2" fill="#2EC4A0" />
        </>
      )
    default:
      return (
        <>
          {fond}
          <circle cx="128" cy="24" r="10" fill="#FFC145" />
          <circle cx="26" cy="96" r="7" fill="#2EC4A0" />
          <rect x="42" y="32" width="76" height="64" rx="12" className="fill-surface stroke-ligne-forte" strokeWidth="2" />
          <rect x="42" y="32" width="76" height="16" rx="8" fill="#5B3FD9" />
          <rect x="56" y="26" width="5" height="12" rx="2.5" fill="#1B1446" />
          <rect x="99" y="26" width="5" height="12" rx="2.5" fill="#1B1446" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={52 + c * 15}
                y={56 + r * 12}
                width="10"
                height="7"
                rx="2"
                className={r === 1 && c === 2 ? "fill-corail" : "fill-ligne-forte/60"}
              />
            ))
          )}
        </>
      )
  }
}

/** État vide illustré. */
export function EtatVide({
  titre,
  texte,
  action,
  className,
  illustration = "calendrier",
}: {
  titre: string
  texte?: string
  action?: React.ReactNode
  className?: string
  illustration?: Illustration
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-10 text-center", className)}>
      <svg aria-hidden="true" viewBox="0 0 160 120" className="anim-flotter mb-2 h-28 w-36" fill="none">
        <Dessin type={illustration} />
      </svg>
      <p className="text-base font-extrabold text-foreground">{titre}</p>
      {texte && <p className="max-w-xs text-sm text-muted-foreground">{texte}</p>}
      {action}
    </div>
  )
}
