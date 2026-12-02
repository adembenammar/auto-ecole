import type { Metadata } from "next"

import { EnTetePage } from "@/components/ui-maison"
import { exigerSession } from "@/lib/auth"
import { getElevesMoniteur } from "@/lib/donnees/requetes"

import { ListeEleves } from "./liste-eleves"

export const metadata: Metadata = { title: "Mes élèves" }


export default async function MesEleves() {
  const moniteurId = (await exigerSession(["moniteur"])).moniteurId!
  const liste = await getElevesMoniteur(moniteurId)
  const prets = liste.filter((x) => (x.preparation?.score ?? 0) >= 70).length
  return (
    <>
      <EnTetePage
        titre="Mes élèves"
        sousTitre={`${liste.length} élèves suivis · ${prets} prêt${prets > 1 ? "s" : ""} pour l'examen selon l'indicateur`}
      />
      <ListeEleves liste={liste} />
    </>
  )
}
