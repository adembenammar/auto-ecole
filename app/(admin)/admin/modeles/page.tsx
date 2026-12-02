import type { Metadata } from "next"
import { TriangleAlert } from "lucide-react"

import { Apparition } from "@/components/animations"
import { Jauge } from "@/components/graphiques/jauge"
import { Pastille } from "@/components/pastilles"
import { EnTetePage, Panneau } from "@/components/ui-maison"
import { getSuiviModeles } from "@/lib/donnees/requetes"

import { BoutonRecalcul, InterrupteurModule, ReglageEstimation } from "./reglages"

export const metadata: Metadata = { title: "Modèle ML" }

/** Seuil de mise en service du modèle M2 : AUC-ROC ≥ 0,75 (§4.4) */
const SEUIL_AUC = 75

export default async function SuiviModeles() {
  const { modeles, parametres } = await getSuiviModeles()
  const m = modeles.find((x) => x.code === "M2")

  return (
    <>
      <EnTetePage
        titre="Modèle ML"
        sousTitre="Prédiction de la réussite à l'examen · scores recalculés après chaque leçon validée"
        actions={
          <>
            <BoutonRecalcul />
            <InterrupteurModule actif={parametres.moduleMLActif} />
          </>
        }
      />

      {m && !m.enService && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-carte border border-doux-jaune-ligne bg-doux-jaune px-5 py-4 text-sm text-doux-jaune-texte shadow-carte"
        >
          <TriangleAlert aria-hidden="true" className="size-5 shrink-0" />
          <span>
            <strong>Modèle hors service</strong> : il n&apos;atteint pas son seuil ({m.seuil}). Ses scores sont masqués
            et l&apos;application fonctionne comme sans ML.
          </span>
        </div>
      )}

      {m && (
        <Apparition>
          <Panneau aria-labelledby="t-m2" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-extrabold text-lien">{m.code}</span>
                <h2 id="t-m2" className="text-xl font-extrabold">
                  {m.nom}
                </h2>
                <span className="text-sm text-encre-2">
                  Probabilité qu&apos;un élève réussisse l&apos;examen pratique s&apos;il le passait maintenant.
                </span>
              </div>
              {m.enService ? (
                <Pastille ton="faible" symbole="✓">En service</Pastille>
              ) : (
                <Pastille ton="eleve" symbole="✕">Masqué</Pastille>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Jauge valeur={m.jauge} seuil={SEUIL_AUC} couleur={m.couleur} />
                  <span className="absolute inset-x-0 bottom-0 text-center text-xl font-extrabold tracking-tight">{m.valeur}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-encre-2">{m.metrique} sur le jeu de test</span>
                  <span className="text-xs font-semibold text-muted-foreground">Seuil : {m.seuil}</span>
                </div>
              </div>
            </div>
          </Panneau>
        </Apparition>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <ReglageEstimation actif={parametres.afficherEstimationEleve} />
      </div>
    </>
  )
}
