"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  CalendarPlus,
  CreditCard,
  FileText,
  House,
  ListChecks,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import { MenuCompte, Notifications } from "@/components/app-shell/barre-haut"
import { BasculeTheme } from "@/components/bascule-theme"
import { Logo } from "@/components/app-shell/logo"
import { NavBasMobile } from "@/components/app-shell/nav-bas-mobile"
import type { UtilisateurMenu } from "@/components/app-shell/menu-lateral"
import type { Notification } from "@/lib/donnees/notifications"
import { cn } from "@/lib/utils"

const ENTREES: { libelle: string; href?: string; icone: LucideIcon }[] = [
  { libelle: "Accueil", href: "/eleve", icone: House },
  { libelle: "Réserver", href: "/eleve#reserver", icone: CalendarPlus },
  { libelle: "Mes leçons", href: "/eleve/lecons", icone: ListChecks },
  { libelle: "Ma progression", href: "/eleve/progression", icone: TrendingUp },
  { libelle: "Paiements", href: "/eleve/paiements", icone: CreditCard },
  { libelle: "Documents", href: "/eleve/documents", icone: FileText },
]

export function NavigationEleve({
  utilisateur,
  nomAutoEcole,
  notifications,
}: {
  utilisateur: UtilisateurMenu
  nomAutoEcole: string
  notifications: Notification[]
}) {
  const chemin = usePathname()
  const [ancre, setAncre] = useState("")

  // L'onglet « Réserver » est actif quand l'ancre #reserver est visée.
  useEffect(() => {
    const maj = () => setAncre(window.location.hash)
    maj()
    window.addEventListener("hashchange", maj)
    return () => window.removeEventListener("hashchange", maj)
  }, [])
  const actifHref = chemin === "/eleve" && ancre === "#reserver" ? "/eleve#reserver" : chemin

  return (
    <>
    <header className="sticky top-0 z-40 bg-sidebar/95 text-white shadow-[0_10px_30px_-18px_rgb(27_20_70/0.8)] backdrop-blur-xl">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 size-64 rounded-full bg-primary/40 blur-[90px]" />
      </div>
      <div className="relative mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-8">
        <Logo sousTitre={nomAutoEcole} href="/eleve" />
        <nav aria-label="Espace élève" className="hidden min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] lg:block">
          <ul className="flex gap-1 px-1">
            {ENTREES.map(({ libelle, href, icone: Icone }) => {
              const classes =
                "relative flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-jaune"
              if (!href) {
                return (
                  <li key={libelle}>
                    <span aria-disabled="true" title="Bientôt disponible" className={cn(classes, "cursor-not-allowed text-[#8D86B8]")}>
                      <Icone aria-hidden="true" className="hidden size-4 xl:block" />
                      {libelle}
                    </span>
                  </li>
                )
              }
              const actif = href === actifHref
              return (
                <li key={libelle}>
                  <Link
                    href={href}
                    onClick={() => setAncre(href.includes("#") ? "#reserver" : "")}
                    aria-current={actif ? "page" : undefined}
                    className={cn(
                      classes,
                      actif ? "font-bold text-white" : "text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white"
                    )}
                  >
                    {actif && (
                      <motion.span
                        layoutId="indicateur-eleve"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-sidebar-primary shadow-[0_8px_20px_-8px_rgb(91_63_217/0.9)]"
                      />
                    )}
                    <Icone aria-hidden="true" className="relative hidden size-4 xl:block" />
                    <span className="relative">{libelle}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-2 text-foreground lg:ms-0">
          <BasculeTheme surFondSombre />
          <Notifications notifications={notifications} />
          <div className="rounded-xl bg-surface/95">
            <MenuCompte utilisateur={utilisateur} compact />
          </div>
        </div>
      </div>
    </header>
      <NavBasMobile
        libelle="Espace élève (mobile)"
        entrees={[
          { libelle: "Accueil", href: "/eleve", icone: House, racine: true },
          { libelle: "Réserver", href: "/eleve#reserver", icone: CalendarPlus },
          { libelle: "Leçons", href: "/eleve/lecons", icone: ListChecks },
          { libelle: "Progrès", href: "/eleve/progression", icone: TrendingUp },
          { libelle: "Paiements", href: "/eleve/paiements", icone: CreditCard },
          { libelle: "Docs", href: "/eleve/documents", icone: FileText },
        ]}
      />
    </>
  )
}
