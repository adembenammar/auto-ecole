"use client"

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"

import { cn } from "@/lib/utils"

/**
 * Inclinaison 3D légère qui suit le pointeur, avec un halo lumineux.
 * Désactivée si l'utilisateur a demandé de réduire les animations.
 */
export function Inclinaison({
  children,
  className,
  intensite = 6,
}: {
  children: React.ReactNode
  className?: string
  /** Angle maximal en degrés */
  intensite?: number
}) {
  const reduit = useReducedMotion()
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const ressort = { stiffness: 220, damping: 22 }
  const rotateX = useSpring(useTransform(y, [0, 1], [intensite, -intensite]), ressort)
  const rotateY = useSpring(useTransform(x, [0, 1], [-intensite, intensite]), ressort)
  const halo = useMotionTemplate`radial-gradient(260px circle at ${useTransform(x, (v) => `${v * 100}%`)} ${useTransform(
    y,
    (v) => `${v * 100}%`
  )}, rgb(255 255 255 / 0.18), transparent 70%)`

  if (reduit) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={cn("group/incl relative [perspective:900px]", className)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width)
        y.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => {
        x.set(0.5)
        y.set(0.5)
      }}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative h-full rounded-[inherit]">
        {children}
        <motion.div
          aria-hidden="true"
          style={{ background: halo }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/incl:opacity-100"
        />
      </motion.div>
    </motion.div>
  )
}
