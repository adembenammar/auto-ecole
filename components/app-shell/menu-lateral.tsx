"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { Logo, PictoLogo } from "@/components/app-shell/logo"
import { MENUS, estActif, type Espace } from "@/components/app-shell/navigation"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export type UtilisateurMenu = { prenom: string; nom: string; role: string }

/** Liste des entrées, partagée entre le menu fixe et le tiroir mobile. */
export function NavEntrees({
  espace,
  badges = {},
  replie = false,
  idIndicateur,
  onNavigate,
}: {
  espace: Espace
  badges?: Record<string, number>
  replie?: boolean
  /** Identifiant partagé de l'indicateur animé (un par instance de menu) */
  idIndicateur: string
  onNavigate?: () => void
}) {
  const chemin = usePathname()

  return (
    <ul className="flex flex-col gap-1">
      {MENUS[espace].entrees.map(({ libelle, href, icone: Icone }) => {
        const badge = badges[libelle]
        const actif = href ? estActif(href, chemin) : false
        const classes = cn(
          "group/entree relative flex min-h-11 items-center gap-3 rounded-xl text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-jaune",
          replie ? "justify-center px-0" : "px-3"
        )

        const contenu = (
          <>
            {actif && (
              <motion.span
                layoutId={idIndicateur}
                aria-hidden="true"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-xl bg-sidebar-primary shadow-[0_8px_20px_-8px_rgb(91_63_217/0.9)]"
              >
                <span className="absolute top-2.5 bottom-2.5 -start-4 w-1 rounded-e-full bg-jaune" />
              </motion.span>
            )}
            <Icone aria-hidden="true" className="relative size-[18px] shrink-0 transition-transform duration-200 group-hover/entree:scale-110 group-hover/entree:-rotate-6" />
            <span className={cn("relative truncate", replie && "sr-only")}>{libelle}</span>
            {badge ? (
              <span
                className={cn(
                  "relative flex min-w-5 items-center justify-center rounded-full bg-corail px-1.5 text-[11px] leading-5 font-extrabold text-nuit",
                  replie ? "absolute -top-0.5 -end-0.5 min-w-4 px-1 text-[10px] leading-4" : "ms-auto"
                )}
              >
                {badge}
                <span className="sr-only"> nouveaux</span>
              </span>
            ) : null}
            {!href && !replie && !badge && (
              <span className="relative ms-auto rounded-full border border-sidebar-border px-1.5 py-0.5 text-[10px] font-bold">
                bientôt
              </span>
            )}
          </>
        )

        const element = href ? (
          <Link
            href={href}
            onClick={onNavigate}
            aria-current={actif ? "page" : undefined}
            className={cn(
              classes,
              actif ? "font-bold text-white" : "text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white"
            )}
          >
            {contenu}
          </Link>
        ) : (
          <span aria-disabled="true" className={cn(classes, "cursor-not-allowed text-[#8D86B8]")}>
            {contenu}
          </span>
        )

        return (
          <li key={libelle}>
            {replie ? (
              <Tooltip>
                <TooltipTrigger asChild>{element}</TooltipTrigger>
                <TooltipContent side="right" sideOffset={10} className="bg-encre font-bold text-white">
                  {libelle}
                  {!href && " · bientôt"}
                </TooltipContent>
              </Tooltip>
            ) : (
              element
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function ProfilMenu({ utilisateur, replie = false }: { utilisateur: UtilisateurMenu; replie?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl bg-sidebar-accent/60 p-2.5",
        replie && "justify-center bg-transparent p-0"
      )}
    >
      <AvatarInitiales prenom={utilisateur.prenom} nom={utilisateur.nom} rond className="ring-2 ring-sidebar-border" />
      <span className={cn("flex min-w-0 flex-col text-[13px] leading-tight", replie && "sr-only")}>
        <span className="truncate font-bold text-white">
          {utilisateur.prenom} {utilisateur.nom}
        </span>
        <span className="text-[#B4AEDB]">{utilisateur.role}</span>
      </span>
    </div>
  )
}

/** Menu fixe (ordinateur), repliable en barre d'icônes. */
export function MenuLateral({
  espace,
  sousTitre,
  utilisateur,
  badges,
  replie,
  onBasculer,
}: {
  espace: Espace
  sousTitre: string
  utilisateur: UtilisateurMenu
  badges?: Record<string, number>
  replie: boolean
  onBasculer: () => void
}) {
  const libelleNav = espace === "admin" ? "Navigation principale" : "Navigation moniteur"
  const Icone = replie ? PanelLeftOpen : PanelLeftClose

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col gap-6 overflow-x-hidden overflow-y-auto bg-sidebar py-6 transition-[width,padding] duration-300 ease-out lg:flex",
        replie ? "w-[84px] px-3" : "w-64 px-4"
      )}
    >
      {/* Halo décoratif */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-20 -left-20 size-56 rounded-full bg-primary/30 blur-[80px]" />

      <div className={cn("relative flex items-center", replie ? "justify-center" : "px-2")}>
        {replie ? (
          <Link
            href="/"
            aria-label="Accueil Auto-école"
            className="group/logo rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-white"
          >
            <PictoLogo className="size-10 transition-transform duration-500 group-hover/logo:-rotate-[30deg]" />
          </Link>
        ) : (
          <Logo sousTitre={sousTitre} />
        )}
      </div>

      <nav aria-label={libelleNav} className="relative flex-1">
        <NavEntrees espace={espace} badges={badges} replie={replie} idIndicateur="indicateur-bureau" />
      </nav>

      <div className="relative flex flex-col gap-3">
        <button
          type="button"
          onClick={onBasculer}
          aria-label={replie ? "Déplier le menu" : "Replier le menu"}
          aria-expanded={!replie}
          className={cn(
            "flex min-h-10 items-center gap-3 rounded-xl text-[13px] font-semibold text-sidebar-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:ring-3 focus-visible:ring-jaune",
            replie ? "justify-center" : "px-3"
          )}
        >
          <Icone aria-hidden="true" className="size-[18px]" />
          {!replie && "Replier le menu"}
        </button>
        <ProfilMenu utilisateur={utilisateur} replie={replie} />
      </div>
    </aside>
  )
}
