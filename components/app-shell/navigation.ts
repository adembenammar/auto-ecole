import {
  BarChart3,
  Bell,
  BrainCircuit,
  CalendarDays,
  CalendarRange,
  Car,
  CircleUser,
  Clock,
  CreditCard,
  LayoutDashboard,
  Settings,
  Users,
  UserRoundCog,
  type LucideIcon,
} from "lucide-react"

export type EntreeMenu = {
  libelle: string
  /** Absent : écran pas encore construit */
  href?: string
  icone: LucideIcon
}

export type Espace = "admin" | "moniteur"

export const MENUS: Record<Espace, { sousTitre: string; entrees: EntreeMenu[] }> = {
  admin: {
    sousTitre: "Administration",
    entrees: [
      { libelle: "Tableau de bord", href: "/admin", icone: LayoutDashboard },
      { libelle: "Planning", href: "/admin/planning", icone: CalendarDays },
      { libelle: "Élèves", href: "/admin/eleves", icone: Users },
      { libelle: "Moniteurs", href: "/admin/moniteurs", icone: UserRoundCog },
      { libelle: "Véhicules", href: "/admin/vehicules", icone: Car },
      { libelle: "Paiements", href: "/admin/paiements", icone: CreditCard },
      { libelle: "Notifications", href: "/admin/notifications", icone: Bell },
      { libelle: "Statistiques", href: "/admin/statistiques", icone: BarChart3 },
      { libelle: "Modèle ML", href: "/admin/modeles", icone: BrainCircuit },
      { libelle: "Paramètres", href: "/admin/parametres", icone: Settings },
    ],
  },
  moniteur: {
    sousTitre: "Espace moniteur",
    entrees: [
      { libelle: "Aujourd'hui", href: "/moniteur", icone: Clock },
      { libelle: "Mon planning", href: "/moniteur/planning", icone: CalendarRange },
      { libelle: "Mes élèves", href: "/moniteur/eleves", icone: Users },
      { libelle: "Disponibilités", href: "/moniteur/disponibilites", icone: CalendarDays },
      { libelle: "Mon profil", href: "/moniteur/profil", icone: CircleUser },
    ],
  },
}

/** La racine d'un espace n'est active que sur son URL exacte. */
export function estActif(href: string, chemin: string) {
  const racine = href.split("/").filter(Boolean).length === 1
  return racine ? chemin === href : chemin === href || chemin.startsWith(`${href}/`)
}
