import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { BasculeTheme } from "@/components/bascule-theme"

import { FormulaireReinitialisation } from "./formulaire-reinitialisation"

export const metadata: Metadata = { title: "Nouveau mot de passe" }

export default function Reinitialiser() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background px-4 py-8 sm:px-10">
      <div className="flex items-center justify-end gap-3">
        <Link
          href="/connexion"
          className="rounded-lg px-2 py-1 text-sm font-bold text-encre-2 outline-none hover:text-lien focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> Retour à la connexion
        </Link>
        <BasculeTheme />
      </div>
      <div className="flex flex-1 items-center justify-center py-10">
        {/* Le jeton est lu dans l'URL (?jeton=…) */}
        <Suspense>
          <FormulaireReinitialisation />
        </Suspense>
      </div>
    </main>
  )
}
