"use client"

import { useEffect, useRef } from "react"
import { animate, useInView, useReducedMotion } from "framer-motion"

import { cn } from "@/lib/utils"

/** Nombre qui monte de 0 à sa valeur à l'apparition (valeur finale immédiate si animations réduites). */
export function CompteurAnime({
  valeur,
  decimales = 0,
  suffixe = "",
  duree = 1.1,
  className,
}: {
  valeur: number
  decimales?: number
  suffixe?: string
  duree?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useInView(ref, { once: true })
  const reduit = useReducedMotion()
  const formater = (n: number) =>
    n.toLocaleString("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }) + suffixe

  useEffect(() => {
    const el = ref.current
    if (!el || !visible) return
    if (reduit) {
      el.textContent = formater(valeur)
      return
    }
    const controle = animate(0, valeur, {
      duration: duree,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => {
        el.textContent = formater(n)
      },
    })
    return () => controle.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, valeur, reduit])

  // Rendu serveur et lecteurs d'écran : la valeur finale.
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {formater(valeur)}
    </span>
  )
}
