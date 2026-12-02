"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type EntreeBas = { libelle: string; href: string; icone: LucideIcon; racine?: boolean }

/** Barre d'onglets fixée en bas de l'écran sur téléphone (style application). */
export function NavBasMobile({ entrees, libelle }: { entrees: EntreeBas[]; libelle: string }) {
  const chemin = usePathname()
  const actif = (e: EntreeBas) =>
    e.href.includes("#") ? false : e.racine ? chemin === e.href : chemin === e.href || chemin.startsWith(`${e.href}/`)

  return (
    <nav
      aria-label={libelle}
      className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-white/10 bg-nuit/95 px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-flottante backdrop-blur-xl lg:hidden"
    >
      <ul className="flex">
        {entrees.map((e) => {
          const estActif = actif(e)
          const Icone = e.icone
          return (
            <li key={e.href} className="flex-1">
              <Link
                href={e.href}
                aria-current={estActif ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-bold outline-none focus-visible:ring-3 focus-visible:ring-jaune",
                  estActif ? "text-nuit" : "text-[#C7C2EA] active:bg-white/10"
                )}
              >
                {estActif && (
                  <motion.span
                    layoutId="onglet-bas"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-jaune"
                  />
                )}
                <Icone aria-hidden="true" className="relative size-5" />
                <span className="relative">{e.libelle}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
