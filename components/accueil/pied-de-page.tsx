import Link from "next/link"

import { Logo } from "@/components/app-shell/logo"
import { getContexte } from "@/lib/donnees/requetes"

const COLONNES = [
  {
    titre: "Produit",
    liens: [
      { libelle: "Fonctionnalités", href: "#fonctionnalites" },
      { libelle: "Pour qui", href: "#pour-qui" },
      { libelle: "Tarifs", href: "#tarifs" },
    ],
  },
  {
    titre: "Espaces",
    liens: [
      { libelle: "Administration", href: "/admin" },
      { libelle: "Moniteur", href: "/moniteur" },
      { libelle: "Élève", href: "/eleve" },
      { libelle: "Connexion", href: "/connexion" },
    ],
  },
]

const ENGAGEMENTS = [
  "Données hébergées dans l'UE",
  "Conforme au RGPD",
  "Accessibilité WCAG 2.1 AA",
  "Aucune décision automatique",
]

export async function PiedDePage() {
  const { parametres } = await getContexte()
  return (
    <footer className="bg-encre text-sidebar-foreground">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-4">
          <Logo sousTitre={parametres.nomAutoEcole} />
          <p className="max-w-xs text-sm leading-relaxed">
            Planning, suivi des élèves et préparation à l&apos;examen pour les auto-écoles.
          </p>
        </div>
        {COLONNES.map((c) => (
          <nav key={c.titre} aria-label={c.titre} className="flex flex-col gap-3">
            <h2 className="text-sm font-extrabold text-white">{c.titre}</h2>
            <ul className="flex flex-col gap-2">
              {c.liens.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="rounded text-sm outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-jaune"
                  >
                    {l.libelle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-extrabold text-white">Nos engagements</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {ENGAGEMENTS.map((e) => (
              <li key={e} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-menthe" />
                {e}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-3 px-4 py-6 text-xs text-[#B4AEDB] sm:px-8">
          <span>© 2026 {parametres.nomAutoEcole}</span>
          <span>La prédiction aide l&apos;équipe, elle ne décide jamais à sa place.</span>
        </div>
      </div>
    </footer>
  )
}
