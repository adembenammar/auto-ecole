import type { Metadata } from "next"

import { EnTetePage } from "@/components/ui-maison"
import { exigerSession } from "@/lib/auth"
import { getDisponibilites } from "@/lib/donnees/requetes"

import { GrilleDisponibilites } from "./grille-disponibilites"

export const metadata: Metadata = { title: "Disponibilités" }

export default async function Disponibilites() {
  const donnees = await getDisponibilites((await exigerSession(["moniteur"])).moniteurId!)
  return (
    <>
      <EnTetePage titre="Disponibilités" sousTitre="Vos créneaux habituels et vos absences" />
      <GrilleDisponibilites donnees={donnees} />
    </>
  )
}
