import type { Metadata } from "next"
import Link from "next/link"
import { BrainCircuit } from "lucide-react"

import { EnTetePage } from "@/components/ui-maison"
import { getParametres } from "@/lib/donnees/requetes"

import { FormulaireParametres } from "./formulaire-parametres"

export const metadata: Metadata = { title: "Paramètres" }

export default async function Parametres() {
  const donnees = await getParametres()
  return (
    <>
      <EnTetePage titre="Paramètres" sousTitre="Réglages de l'auto-école, des leçons et des rappels" />
      <Link
        href="/admin/modeles"
        className="group flex items-center gap-4 rounded-carte border border-border bg-surface p-5 shadow-carte outline-none transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-carte-survol focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-white transition-transform group-hover:rotate-6">
          <BrainCircuit aria-hidden="true" className="size-5" />
        </span>
        <span className="flex flex-1 flex-col">
          <span className="font-extrabold">Modèle de préparation à l&apos;examen</span>
          <span className="text-sm text-muted-foreground">Réglé depuis l&apos;écran « Modèle ML »</span>
        </span>
        <span aria-hidden="true" className="text-lien transition-transform group-hover:translate-x-1 rtl:rotate-180">
          →
        </span>
      </Link>
      <FormulaireParametres {...donnees} />
    </>
  )
}
