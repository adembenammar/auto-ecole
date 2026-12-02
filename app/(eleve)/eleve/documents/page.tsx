import type { Metadata } from "next"

import { EnTetePage } from "@/components/ui-maison"
import { exigerSession } from "@/lib/auth"
import { getDocumentsEleve } from "@/lib/donnees/requetes"

import { Documents } from "./documents"

export const metadata: Metadata = { title: "Documents" }

export default async function PageDocuments() {
  const session = await exigerSession(["eleve"])
  const { eleveId, documents } = await getDocumentsEleve(session.eleveId!)
  return (
    <>
      <EnTetePage titre="Documents" sousTitre="Les pièces nécessaires à ton inscription à l'examen" />
      <Documents eleveId={eleveId} documents={documents} />
    </>
  )
}
