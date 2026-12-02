"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

/** Bascule clair / sombre, icône animée. */
export function BasculeTheme({ className, surFondSombre = false }: { className?: string; surFondSombre?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [monte, setMonte] = useState(false)
  // Le thème réel n'est connu qu'après le montage (préférence stockée ou système).
  // eslint-disable-next-line react-hooks/set-state-in-effect -- détection du montage
  useEffect(() => setMonte(true), [])
  const sombre = monte && resolvedTheme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(sombre ? "light" : "dark")}
      aria-label={sombre ? "Passer en mode clair" : "Passer en mode sombre"}
      className={cn(
        "relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border outline-none transition-colors focus-visible:ring-3",
        surFondSombre
          ? "border-white/15 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-jaune"
          : "border-border bg-surface text-encre-2 shadow-carte hover:border-ligne-forte hover:text-lien focus-visible:ring-ring/50",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={sombre ? "lune" : "soleil"}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex"
        >
          {sombre ? <Moon aria-hidden="true" className="size-5" /> : <Sun aria-hidden="true" className="size-5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
