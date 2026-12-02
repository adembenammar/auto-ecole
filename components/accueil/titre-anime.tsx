"use client"

import { motion, useScroll, useSpring } from "framer-motion"

const mot = {
  cache: { opacity: 0, y: "0.5em", filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
}

/** Titre révélé mot par mot ; la partie `accent` reçoit le dégradé animé. */
export function TitreAnime({ debut, accent, fin = "" }: { debut: string; accent: string; fin?: string }) {
  const morceaux = [
    ...debut.split(" ").map((t) => ({ t, accent: false })),
    { t: accent, accent: true },
  ]
  return (
    <motion.h1
      initial="cache"
      animate="visible"
      transition={{ staggerChildren: 0.07, delayChildren: 0.15 }}
      className="text-[40px] leading-[1.05] font-extrabold tracking-tight text-foreground sm:text-[56px]"
    >
      <span className="sr-only">
        {debut} {accent}
        {fin}
      </span>
      <span aria-hidden="true">
        {morceaux.map((m, i) => (
          <motion.span
            key={i}
            variants={mot}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={m.accent ? "texte-degrade inline-block" : "inline-block"}
          >
            {m.t}
            {i < morceaux.length - 1 ? " " : fin}
          </motion.span>
        ))}
      </span>
    </motion.h1>
  )
}

/** Fine barre de progression du défilement, en haut de la page. */
export function ProgressionDefilement() {
  const { scrollYProgress } = useScroll()
  const largeur = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: largeur }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-primary via-corail to-jaune"
    />
  )
}
