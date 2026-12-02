"use client"

// Boutons reliés à une Server Action : état d'envoi, message de succès ou d'erreur.
import { useState, useTransition } from "react"
import { Check, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { relancerEleve } from "@/lib/actions/gestion"
import { confirmerLecon, envoyerRappelLecon, proposerExamen } from "@/lib/actions/lecons"

type Resultat = { ok: true; donnees?: { local?: boolean } } | { ok: false; erreur: string }

function BoutonAction({
  action,
  succes,
  description,
  libelleFait,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "action"> & {
  action: () => Promise<Resultat>
  succes: string
  description?: string
  libelleFait?: string
}) {
  const [envoi, demarrer] = useTransition()
  const [fait, setFait] = useState(false)
  return (
    <Button
      {...props}
      disabled={envoi || fait || props.disabled}
      onClick={() =>
        demarrer(async () => {
          const r = await action()
          if (!r.ok) {
            toast.error("Action impossible", { description: r.erreur })
            return
          }
          setFait(true)
          toast.success(succes, {
            description: r.donnees?.local
              ? "Aucun fournisseur configuré : message déposé dans la boîte locale (stockage/boite-envoi)."
              : description,
          })
        })
      }
    >
      {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
      {fait && !envoi && <Check aria-hidden="true" />}
      {fait && libelleFait ? libelleFait : children}
    </Button>
  )
}

export function BoutonProposerExamen({ eleveId, prenom, className }: { eleveId: string; prenom: string; className?: string }) {
  return (
    <BoutonAction
      className={className}
      action={() => proposerExamen(eleveId)}
      succes={`${prenom} proposé·e pour l'examen`}
      description="L'administrateur est prévenu. La décision reste la vôtre : le score n'est qu'un indicateur."
      libelleFait="Proposé·e"
    >
      Proposer à l&apos;examen
    </BoutonAction>
  )
}

export function BoutonRappelLecon({ leconId, prenom, className }: { leconId: string; prenom: string; className?: string }) {
  return (
    <BoutonAction
      variant="outline"
      className={className}
      action={() => envoyerRappelLecon(leconId)}
      succes={`Rappel envoyé à ${prenom}`}
      description="Visible dans le journal des envois (Notifications)."
      libelleFait="Rappel envoyé"
    >
      Envoyer un rappel
    </BoutonAction>
  )
}

export function BoutonRelancerEleve({ eleveId, prenom, className }: { eleveId: string; prenom: string; className?: string }) {
  return (
    <BoutonAction
      className={className}
      action={() => relancerEleve(eleveId)}
      succes={`${prenom} a été relancé·e`}
      description="Message « Relance élève inactif », visible dans le journal des envois."
      libelleFait="Relancé·e"
    >
      Relancer
    </BoutonAction>
  )
}

export function BoutonConfirmerLecon({ leconId, dejaConfirmee, className }: { leconId: string; dejaConfirmee: boolean; className?: string }) {
  return (
    <BoutonAction
      className={className}
      disabled={dejaConfirmee}
      action={() => confirmerLecon(leconId)}
      succes="Présence confirmée"
      description="Ton moniteur est prévenu. À bientôt !"
      libelleFait="Confirmée"
    >
      {dejaConfirmee ? "Confirmée" : "Je confirme"}
    </BoutonAction>
  )
}
