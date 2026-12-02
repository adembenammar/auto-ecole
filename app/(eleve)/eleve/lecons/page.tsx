import type { Metadata } from "next"
import Link from "next/link"

import { EnTetePage } from "@/components/ui-maison"
import { buttonVariants } from "@/components/ui/button"
import { exigerSession } from "@/lib/auth"
import { getLeconsEleve } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

import { ListeLecons } from "./liste-lecons"

export const metadata: Metadata = { title: "Mes leçons" }

export default async function MesLecons() {
  const donnees = await getLeconsEleve((await exigerSession(["eleve"])).eleveId!)
  return (
    <>
      <EnTetePage
        titre="Mes leçons"
        sousTitre={`Annulation gratuite jusqu'à ${donnees.delaiAnnulationHeures} h avant chaque leçon`}
        actions={
          <Link href="/eleve#reserver" className={cn(buttonVariants(), "h-11 rounded-xl px-4 font-bold")}>
            + Réserver une leçon
          </Link>
        }
      />
      <ListeLecons donnees={donnees} />
    </>
  )
}
