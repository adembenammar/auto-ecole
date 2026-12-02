"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Fragment, useEffect, useState } from "react"
import {
  Bell,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Info,
  LogOut,
  Menu,
  Search,
  UserRound,
} from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { BasculeTheme } from "@/components/bascule-theme"
import { Logo, PictoLogo } from "@/components/app-shell/logo"
import { NavEntrees, ProfilMenu, type UtilisateurMenu } from "@/components/app-shell/menu-lateral"
import { MENUS, type Espace } from "@/components/app-shell/navigation"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { seDeconnecter } from "@/lib/actions/auth"
import { marquerNotificationsLues } from "@/lib/actions/gestion"
import type { Notification } from "@/lib/donnees/notifications"
import type { Role } from "@/lib/types"
import { cn } from "@/lib/utils"

export type DonneesEntete = {
  role: Role
  notifications: Notification[]
  libelles: Record<string, string>
  eleves: { id: string; prenom: string; nom: string; href: string | null }[]
}

const SEGMENTS: Record<string, string> = {
  admin: "Tableau de bord",
  planning: "Planning",
  eleves: "Élèves",
  modeles: "Modèle ML",
  moniteur: "Aujourd'hui",
  moniteurs: "Moniteurs",
  vehicules: "Véhicules",
  paiements: "Paiements",
  notifications: "Notifications",
  statistiques: "Statistiques",
  parametres: "Paramètres",
  disponibilites: "Disponibilités",
  profil: "Mon profil",
}

const ICONE_NOTIF = {
  alerte: { icone: CircleAlert, style: "bg-risque-eleve-bg text-risque-eleve-fg" },
  info: { icone: Info, style: "bg-accent text-lien-fort" },
  succes: { icone: CircleCheck, style: "bg-risque-faible-bg text-risque-faible-fg" },
}

const BOUTON_ICONE =
  "relative flex size-11 items-center justify-center rounded-xl border border-border bg-surface text-encre-2 shadow-carte outline-none transition-colors hover:border-ligne-forte hover:text-lien focus-visible:ring-3 focus-visible:ring-ring/50"

function FilAriane({ libelles }: { libelles: Record<string, string> }) {
  const chemin = usePathname()
  const segments = chemin.split("/").filter(Boolean)
  const miettes = segments.map((s, i) => ({
    libelle: SEGMENTS[s] ?? libelles[s] ?? decodeURIComponent(s),
    href: "/" + segments.slice(0, i + 1).join("/"),
  }))
  return (
    <nav aria-label="Fil d'Ariane" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {miettes.map((m, i) => {
          const dernier = i === miettes.length - 1
          return (
            <Fragment key={m.href}>
              {i > 0 && <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />}
              <li className={cn("min-w-0", !dernier && "hidden sm:block")}>
                {dernier ? (
                  <span aria-current="page" className="block truncate font-extrabold text-foreground">
                    {m.libelle}
                  </span>
                ) : (
                  <Link href={m.href} className="truncate font-semibold text-muted-foreground hover:text-lien">
                    {m.libelle}
                  </Link>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

function Recherche({ espace, eleves }: { espace: Espace; eleves: DonneesEntete["eleves"] }) {
  const [ouvert, setOuvert] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        setOuvert((o) => !o)
      }
    }
    window.addEventListener("keydown", surTouche)
    return () => window.removeEventListener("keydown", surTouche)
  }, [])

  const aller = (href: string) => {
    setOuvert(false)
    router.push(href)
  }
  const pages = MENUS[espace].entrees.filter((e) => e.href)

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="flex h-11 items-center gap-2.5 rounded-xl border border-border bg-surface px-3 text-sm text-muted-foreground shadow-carte outline-none transition-colors hover:border-ligne-forte focus-visible:ring-3 focus-visible:ring-ring/50 md:w-64"
        aria-label="Rechercher (Ctrl+K)"
      >
        <Search aria-hidden="true" className="size-[18px]" />
        <span className="hidden md:inline">Rechercher…</span>
        <kbd className="ms-auto hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-[11px] font-bold md:inline">
          Ctrl K
        </kbd>
      </button>
      <CommandDialog
        open={ouvert}
        onOpenChange={setOuvert}
        title="Recherche"
        description="Rechercher une page ou un élève"
        className="rounded-carte! shadow-flottante"
      >
        <Command className="rounded-carte">
        <CommandInput placeholder="Page, élève…" />
        <CommandList>
          <CommandEmpty>Aucun résultat.</CommandEmpty>
          <CommandGroup heading="Pages">
            {pages.map(({ libelle, href, icone: Icone }) => (
              <CommandItem key={href} value={libelle} onSelect={() => aller(href!)}>
                <Icone aria-hidden="true" />
                {libelle}
              </CommandItem>
            ))}
          </CommandGroup>
          {eleves.some((e) => e.href) && (
            <CommandGroup heading="Élèves">
              {eleves
                .filter((e) => e.href)
                .map((e) => (
                  <CommandItem key={e.id} value={`${e.prenom} ${e.nom}`} onSelect={() => aller(e.href!)}>
                    <AvatarInitiales prenom={e.prenom} nom={e.nom} taille="xs" rond />
                    {e.prenom} {e.nom}
                  </CommandItem>
                ))}
            </CommandGroup>
          )}
        </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

export function Notifications({ notifications }: { notifications: Notification[] }) {
  const [lues, setLues] = useState(() => new Set(notifications.filter((n) => n.lue).map((n) => n.id)))
  const nonLues = notifications.filter((n) => !lues.has(n.id)).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={BOUTON_ICONE} aria-label={`Notifications, ${nonLues} non lues`}>
          <Bell aria-hidden="true" className={cn("size-5", nonLues > 0 && "anim-balancer")} />
          {nonLues > 0 && (
            <span className="absolute -top-1 -end-1 flex min-w-5 items-center justify-center rounded-full border-2 border-background bg-corail px-1 text-[11px] leading-4 font-extrabold text-nuit">
              {nonLues}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[340px] rounded-carte p-2 shadow-flottante">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0 text-sm font-extrabold text-foreground">Notifications</DropdownMenuLabel>
          {nonLues > 0 && (
            <button
              type="button"
              onClick={() => {
                setLues(new Set(notifications.map((n) => n.id)))
                void marquerNotificationsLues()
              }}
              className="rounded text-xs font-bold text-lien hover:underline"
            >
              Tout marquer comme lu
            </button>
          )}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">Aucune notification.</p>
        )}
        {notifications.map((n) => {
          const { icone: Icone, style } = ICONE_NOTIF[n.type]
          const lue = lues.has(n.id)
          return (
            <DropdownMenuItem
              key={n.id}
              onSelect={(e) => {
                e.preventDefault()
                setLues((s) => new Set(s).add(n.id))
                if (!n.lue) void marquerNotificationsLues([n.id])
              }}
              className="items-start gap-3 rounded-xl p-2.5"
            >
              <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg", style)}>
                <Icone aria-hidden="true" className="size-4" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn("text-[13px] text-foreground", lue ? "font-semibold" : "font-extrabold")}>
                  {n.titre}
                </span>
                <span className="text-xs text-encre-2">{n.texte}</span>
                <span className="text-[11px] text-muted-foreground">{n.quand}</span>
              </span>
              {!lue && (
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                  <span className="sr-only">Non lue</span>
                </span>
              )}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Écran « profil » selon l'espace (le rôle affiché est un libellé : « Moniteur », « Élève · permis B »…) */
function ecranProfil(role: string) {
  if (role.startsWith("Moniteur")) return { href: "/moniteur/profil", libelle: "Mon profil" }
  if (role.startsWith("Élève")) return { href: "/eleve/documents", libelle: "Mon dossier" }
  return { href: "/admin/parametres", libelle: "Paramètres" }
}

export function MenuCompte({ utilisateur, compact = false }: { utilisateur: UtilisateurMenu; compact?: boolean }) {
  const router = useRouter()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Compte de ${utilisateur.prenom} ${utilisateur.nom}`}
          className="flex items-center gap-2.5 rounded-xl p-1 outline-none transition-colors hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50 sm:pe-3"
        >
          <AvatarInitiales prenom={utilisateur.prenom} nom={utilisateur.nom} rond />
          <span className={cn("hidden flex-col text-start leading-tight", !compact && "sm:flex")}>
            <span className="text-[13px] font-bold text-foreground">
              {utilisateur.prenom} {utilisateur.nom}
            </span>
            <span className="text-xs text-muted-foreground">{utilisateur.role}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60 rounded-carte p-2 shadow-flottante">
        <DropdownMenuLabel className="flex flex-col px-2 py-1.5">
          <span className="text-sm font-extrabold text-foreground">
            {utilisateur.prenom} {utilisateur.nom}
          </span>
          <span className="text-xs font-semibold text-muted-foreground">{utilisateur.role}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push(ecranProfil(utilisateur.role).href)} className="rounded-lg">
          <UserRound aria-hidden="true" /> {ecranProfil(utilisateur.role).libelle}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void seDeconnecter()} className="rounded-lg">
          <LogOut aria-hidden="true" /> Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function BarreHaut({
  espace,
  sousTitre,
  utilisateur,
  badges,
  entete,
}: {
  espace: Espace
  sousTitre: string
  utilisateur: UtilisateurMenu
  badges?: Record<string, number>
  entete: DonneesEntete
}) {
  const [tiroir, setTiroir] = useState(false)
  const libelleNav = espace === "admin" ? "Navigation principale" : "Navigation moniteur"

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-8 lg:px-10">
        <Sheet open={tiroir} onOpenChange={setTiroir}>
          <SheetTrigger asChild>
            <button type="button" aria-label="Ouvrir le menu" className={cn(BOUTON_ICONE, espace === "moniteur" ? "hidden" : "lg:hidden")}>
              <Menu aria-hidden="true" className="size-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 gap-6 border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="px-2">
              <Logo sousTitre={sousTitre} />
            </div>
            <nav aria-label={libelleNav} className="flex-1 overflow-y-auto">
              <NavEntrees
                espace={espace}
                badges={badges}
                idIndicateur="indicateur-tiroir"
                onNavigate={() => setTiroir(false)}
              />
            </nav>
            <ProfilMenu utilisateur={utilisateur} />
          </SheetContent>
        </Sheet>

        {espace === "moniteur" && (
          <Link href="/moniteur" aria-label="Accueil moniteur" className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden">
            <PictoLogo />
          </Link>
        )}
        <FilAriane libelles={entete.libelles} />

        <div className="ms-auto flex items-center gap-2 sm:gap-3">
          <Recherche espace={espace} eleves={entete.eleves} />
          <BasculeTheme className="hidden sm:flex" />
          <Notifications notifications={entete.notifications} />
          <MenuCompte utilisateur={utilisateur} />
        </div>
      </div>
    </header>
  )
}
