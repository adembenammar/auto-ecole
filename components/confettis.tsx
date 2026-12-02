"use client"

import { useMemo } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"

const COULEURS = ["#5B3FD9", "#FF6B4A", "#FFC145", "#2EC4A0", "#B3A4FF"]

/**
 * Pluie de confettis brève, déclenchée à chaque changement de `cle`.
 * Rien n'est affiché si l'utilisateur a demandé de réduire les animations.
 */
export function Confettis({ cle }: { cle: number }) {
  const reduit = useReducedMotion()
  const morceaux = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 46 + (i % 3) * 0.2
        const force = 160 + ((i * 37) % 140)
        return {
          x: Math.cos(angle) * force,
          y: Math.sin(angle) * force - 120,
          rotation: (i * 47) % 360,
          couleur: COULEURS[i % COULEURS.length],
          rond: i % 4 === 0,
          taille: 6 + (i % 3) * 3,
        }
      }),
    []
  )
  if (reduit || cle === 0) return null

  // Rendu dans <body> : aucun ancêtre transformé ne décale la pluie.
  return createPortal(
    <AnimatePresence>
      <div key={cle} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center">
        {morceaux.map((m, i) => (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
            animate={{ x: m.x, y: [0, m.y, m.y + 420], opacity: [1, 1, 0], rotate: m.rotation + 540, scale: 1 }}
            transition={{ duration: 1.9, ease: [0.2, 0.8, 0.4, 1], times: [0, 0.35, 1] }}
            className="absolute"
            style={{
              width: m.taille,
              height: m.rond ? m.taille : m.taille * 1.8,
              background: m.couleur,
              borderRadius: m.rond ? "999px" : "2px",
            }}
          />
        ))}
      </div>
    </AnimatePresence>,
    document.body
  )
}
