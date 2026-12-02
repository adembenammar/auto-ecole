// Motifs décoratifs des cartes « espaces » : ils se déplacent légèrement au survol.

export function MotifEspace({ motif }: { motif: "graphique" | "route" | "cible" }) {
  const base =
    "pointer-events-none absolute -end-10 -bottom-10 h-44 w-52 opacity-20 transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-105"

  if (motif === "graphique") {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 180" className={base} fill="none">
        {[30, 70, 110, 150, 190].map((x, i) => (
          <rect key={x} x={x - 14} y={150 - (i + 1) * 24} width="26" height={(i + 1) * 24 + 30} rx="8" fill="currentColor" />
        ))}
        <path d="M10 120 C60 100 90 60 130 58 S190 30 214 14" stroke="#FFC145" strokeWidth="6" strokeLinecap="round" />
      </svg>
    )
  }
  if (motif === "route") {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 180" className={base} fill="none">
        <path d="M40 190 C80 120 120 110 150 70 S200 10 230 -10" stroke="currentColor" strokeWidth="44" strokeLinecap="round" />
        <path
          d="M40 190 C80 120 120 110 150 70 S200 10 230 -10"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeDasharray="14 14"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 220 180" className={base} fill="none">
      {[80, 58, 36, 14].map((r) => (
        <circle key={r} cx="130" cy="110" r={r} stroke="currentColor" strokeWidth="10" />
      ))}
      <path d="M40 40 L126 106" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}
