"use client"

import { motion, type HTMLMotionProps } from "framer-motion"

/** Apparition discrète (fondu + glissé) quand l'élément entre à l'écran. */
export function Apparition({
  delai = 0,
  decalage = 24,
  ...props
}: HTMLMotionProps<"div"> & { delai?: number; decalage?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: decalage }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: delai, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    />
  )
}

/** Flottement lent et continu (coupé si « réduire les animations »). */
export function Flottant({
  amplitude = 10,
  duree = 6,
  delai = 0,
  ...props
}: HTMLMotionProps<"div"> & { amplitude?: number; duree?: number; delai?: number }) {
  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0] }}
      transition={{ duration: duree, delay: delai, repeat: Infinity, ease: "easeInOut" }}
      {...props}
    />
  )
}
