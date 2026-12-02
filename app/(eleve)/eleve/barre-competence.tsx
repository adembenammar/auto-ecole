"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"

/** Niveau d'une compétence sur 4, segments qui se remplissent à l'apparition. */
export function BarreCompetence({ libelle, niveau, delai = 0 }: { libelle: string; niveau: number; delai?: number }) {
  // L'apparition est détectée sur la ligne entière : un segment à largeur nulle
  // ne serait jamais considéré comme visible.
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { once: true, margin: "-20px" })
  return (
    <div ref={ref} className="flex flex-col gap-1.5">
      <div className="flex justify-between text-[13px]">
        <span className="font-bold">{libelle}</span>
        <span className="font-bold text-muted-foreground">
          {niveau} / 4<span className="sr-only"> niveaux</span>
        </span>
      </div>
      <div aria-hidden="true" className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-2 overflow-hidden rounded-full bg-muted">
            {n <= niveau && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: visible ? 1 : 0 }}
                transition={{ duration: 0.4, delay: delai + n * 0.08, ease: "easeOut" }}
                className="h-full origin-left rounded-full bg-primary"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
