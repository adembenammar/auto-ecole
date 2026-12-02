import { Suspense } from "react"

import { Coquille } from "@/components/app-shell/coquille"
import { ChargementEspace } from "@/components/chargement-espace"
import { ROLES_GESTION, exigerSession } from "@/lib/auth"
import { getContexte, getEntete } from "@/lib/donnees/requetes"

// Espace d'administration : réservé à l'administrateur (proxy.ts + vérification ici).
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ChargementEspace />}>
      <EspaceAdmin>{children}</EspaceAdmin>
    </Suspense>
  )
}

async function EspaceAdmin({ children }: { children: React.ReactNode }) {
  const session = await exigerSession(ROLES_GESTION)
  const [entete, { parametres }] = await Promise.all([getEntete(session), getContexte()])
  return (
    <Coquille
      espace="admin"
      sousTitre={parametres.nomAutoEcole}
      utilisateur={{ prenom: session.prenom, nom: session.nom, role: "Administrateur" }}
      badges={{ Notifications: entete.notifications.filter((n) => !n.lue).length }}
      entete={entete}
    >
      {children}
    </Coquille>
  )
}
