import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { BasculeTheme } from "@/components/bascule-theme"
import { FormulaireConnexion } from "@/components/connexion/formulaire-connexion"
import { PanneauAccroche } from "@/components/connexion/panneau-accroche"
import { getContexte } from "@/lib/donnees/requetes"

export const metadata: Metadata = { title: "Connexion" }

// Écran de connexion (F-01) en deux panneaux.
export default async function Connexion() {
  const { parametres } = await getContexte()
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <PanneauAccroche nomAutoEcole={parametres.nomAutoEcole} />
      <main className="relative flex flex-col bg-background px-4 py-8 sm:px-10">
        <div aria-hidden="true" className="grille-points absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_60%)]" />
        <div className="relative flex items-center justify-end gap-3">
          <Link
            href="/"
            className="rounded-lg px-2 py-1 text-sm font-bold text-encre-2 outline-none hover:text-lien focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> Retour à l&apos;accueil
          </Link>
          <BasculeTheme />
        </div>
        <div className="relative flex flex-1 items-center justify-center py-10">
          {/* Le formulaire lit ?suivant= et ?erreur= dans l'URL */}
          <Suspense>
            <FormulaireConnexion />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
