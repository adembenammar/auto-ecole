"use client"

import { motion, useReducedMotion } from "framer-motion"

/**
 * Jauge semi-circulaire animée. `valeur` et `seuil` sont en % (0–100).
 * Le repère du seuil est dessiné ; le texte à côté donne les valeurs exactes.
 */
export function Jauge({
  valeur,
  seuil,
  couleur,
}: {
  valeur: number
  seuil: number
  couleur: string
}) {
  const reduit = useReducedMotion()
  const r = 52
  const longueur = Math.PI * r
  const angleSeuil = Math.PI * (1 - seuil / 100)
  const sx = 70 + r * Math.cos(angleSeuil)
  const sy = 66 - r * Math.sin(angleSeuil)
  const atteint = valeur >= seuil

  return (
    <svg aria-hidden="true" viewBox="0 0 140 76" className="h-[76px] w-[140px]">
      <path d="M18 66 A52 52 0 0 1 122 66" fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-muted" />
      <motion.path
        d="M18 66 A52 52 0 0 1 122 66"
        fill="none"
        style={{ stroke: couleur }}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={longueur}
        initial={{ strokeDashoffset: longueur }}
        whileInView={{ strokeDashoffset: longueur * (1 - valeur / 100) }}
        viewport={{ once: true }}
        transition={{ duration: reduit ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <line
        x1={70 + (r - 10) * Math.cos(angleSeuil)}
        y1={66 - (r - 10) * Math.sin(angleSeuil)}
        x2={sx + 9 * Math.cos(angleSeuil)}
        y2={sy - 9 * Math.sin(angleSeuil)}
        strokeWidth="3"
        strokeLinecap="round"
        className={atteint ? "stroke-foreground" : "stroke-corail"}
      />
    </svg>
  )
}
