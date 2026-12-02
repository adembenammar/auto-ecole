"use client"

import { motion } from "framer-motion"

/** Transition douce à chaque changement de page ; les sections apparaissent en cascade. */
export function TransitionPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="cascade flex min-w-0 flex-1 flex-col gap-6"
    >
      {children}
    </motion.div>
  )
}
