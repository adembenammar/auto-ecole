import { Suspense } from "react"

import { NavigationEleve } from "@/components/app-shell/navigation-eleve"
import { ChargementEspace } from "@/components/chargement-espace"
import { exigerSession } from "@/lib/auth"
import { getContexte, getEntete } from "@/lib/donnees/requetes"

// Espace élève : réservé au rôle élève (proxy.ts + vérification ici).
export default function EleveLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ChargementEspace />}>
      <EspaceEleve>{children}</EspaceEleve>
    </Suspense>
  )
}

async function EspaceEleve({ children }: { children: React.ReactNode }) {
  const session = await exigerSession(["eleve"])
  const [{ parametres }, entete] = await Promise.all([getContexte(), getEntete(session)])
  return (
    <div className="flex min-h-screen flex-col">
      <NavigationEleve
        utilisateur={{ prenom: session.prenom, nom: session.nom, role: "Élève · permis B" }}
        nomAutoEcole={parametres.nomAutoEcole}
        notifications={entete.notifications}
      />
      <main className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 px-4 pt-6 pb-28 sm:px-8 sm:pt-8 lg:pb-8">{children}</main>
    </div>
  )
}
