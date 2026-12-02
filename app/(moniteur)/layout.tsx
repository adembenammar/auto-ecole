import { Suspense } from "react"

import { Coquille } from "@/components/app-shell/coquille"
import { ChargementEspace } from "@/components/chargement-espace"
import { exigerSession } from "@/lib/auth"
import { getEntete, getEspaceMoniteur } from "@/lib/donnees/requetes"

// Espace moniteur : réservé au rôle moniteur (proxy.ts + vérification ici).
export default function MoniteurLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ChargementEspace />}>
      <EspaceMoniteur>{children}</EspaceMoniteur>
    </Suspense>
  )
}

async function EspaceMoniteur({ children }: { children: React.ReactNode }) {
  const session = await exigerSession(["moniteur"])
  const [entete, espace] = await Promise.all([getEntete(session), getEspaceMoniteur(session.moniteurId!)])
  return (
    <Coquille
      espace="moniteur"
      utilisateur={{ prenom: session.prenom, nom: session.nom, role: "Moniteur" }}
      badges={{ "Aujourd'hui": espace.aValiderIds.length }}
      entete={entete}
    >
      {children}
    </Coquille>
  )
}
