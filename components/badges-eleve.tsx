"use client"

import { motion } from "framer-motion"
import { Car, Clock3, FileCheck2, Footprints, Lock, ParkingSquare, Route, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const ICONES: Record<string, LucideIcon> = {
  pas: Footprints,
  heures: Clock3,
  volant: Car,
  manoeuvres: ParkingSquare,
  route: Route,
  dossier: FileCheck2,
}

const TEINTES = ["bg-primary text-white", "bg-corail text-nuit", "bg-jaune text-nuit", "bg-menthe text-nuit"]

export type Badge = { id: string; titre: string; detail: string; icone: keyof typeof ICONES; obtenu: boolean }

/** Badges d'étapes : obtenus en couleur (avec reflet), à venir en gris avec un cadenas. */
export function BadgesEleve({ badges, compact = false }: { badges: Badge[]; compact?: boolean }) {
  const obtenus = badges.filter((b) => b.obtenu).length
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-muted-foreground">
          {obtenus} badge{obtenus > 1 ? "s" : ""} sur {badges.length}
        </span>
      </div>
      <ul className={cn("grid gap-3", compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6")}>
        {badges.map((b, i) => {
          const Icone = b.obtenu ? ICONES[b.icone] : Lock
          return (
            <motion.li
              key={b.id}
              initial={{ opacity: 0, scale: 0.6, rotate: -10 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 320, damping: 18, delay: i * 0.07 }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span
                className={cn(
                  "group relative flex size-16 items-center justify-center overflow-hidden rounded-full border-4 transition-transform hover:scale-110",
                  b.obtenu
                    ? cn(TEINTES[i % TEINTES.length], "border-surface shadow-[0_10px_24px_-10px_rgb(91_63_217/0.7)]")
                    : "border-dashed border-ligne-forte bg-muted text-muted-foreground"
                )}
              >
                <Icone aria-hidden="true" className="size-7" />
                {b.obtenu && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: "-120%" }}
                    animate={{ x: "120%" }}
                    transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 3.5 + i * 0.4, ease: "easeInOut" }}
                    className="absolute inset-0 bg-[linear-gradient(110deg,transparent_35%,rgb(255_255_255/0.5)_50%,transparent_65%)]"
                  />
                )}
              </span>
              <span className="flex flex-col">
                <span className={cn("text-[13px] font-extrabold", !b.obtenu && "text-muted-foreground")}>{b.titre}</span>
                {!compact && <span className="text-[11px] text-muted-foreground">{b.detail}</span>}
                <span className="sr-only">{b.obtenu ? "Obtenu" : "À débloquer"}</span>
              </span>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
