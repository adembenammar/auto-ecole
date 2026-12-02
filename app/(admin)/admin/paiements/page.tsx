import type { Metadata } from "next"
import Link from "next/link"
import { AlertCircle, Banknote, CreditCard, Landmark, Receipt, Wallet } from "lucide-react"

import { Apparition } from "@/components/animations"
import { AvatarInitiales } from "@/components/avatar-initiales"
import { EtatVide } from "@/components/etat-vide"
import { GraphiqueAnneau, GraphiqueBarres } from "@/components/graphiques/graphiques-gestion"
import { TuileStat } from "@/components/tuile-stat"
import { EnTetePage, Panneau, TitrePanneau } from "@/components/ui-maison"
import { MODES_PAIEMENT } from "@/lib/donnees/administratif"
import { dateCourte } from "@/lib/dates"
import { getPaiements, nomComplet } from "@/lib/donnees/requetes"
import { euros } from "@/lib/libelles"

import { BoutonRelance, EnregistrerPaiement } from "./actions-paiements"

export const metadata: Metadata = { title: "Paiements" }

const ICONES_MODE = { carte: CreditCard, virement: Landmark, especes: Banknote, cheque: Receipt }
const COULEURS_MODE = { carte: "#5B3FD9", virement: "#2EC4A0", especes: "#FFC145", cheque: "#FF6B4A" }

export default async function Paiements() {
  const d = await getPaiements()
  return (
    <>
      <EnTetePage
        titre="Paiements"
        sousTitre="Encaissements, soldes et relances"
        actions={
          <EnregistrerPaiement eleves={d.eleves} aujourdhui={d.aujourdhui} />
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <TuileStat icone={Wallet} valeur={d.encaisseCeMois} suffixe=" €" libelle={`Encaissé en ${d.moisCourant}`} ton="menthe" />
        <TuileStat icone={AlertCircle} valeur={d.totalImpayes} suffixe=" €" libelle="Soldes à percevoir" ton="corail" />
        <TuileStat icone={Receipt} valeur={d.impayes.length} libelle="Élèves avec un solde" detail="Relance automatique à J+7" ton="jaune" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panneau aria-labelledby="t-ca" className="flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <TitrePanneau id="t-ca">Chiffre d&apos;affaires encaissé</TitrePanneau>
            <span className="text-[13px] text-muted-foreground">6 derniers mois · octobre en cours</span>
          </div>
          <GraphiqueBarres donnees={d.chiffreAffaires} x="mois" y="montant" unite="euros" />
        </Panneau>
        <Panneau aria-labelledby="t-modes" className="flex flex-col gap-4">
          <TitrePanneau id="t-modes">Moyens de paiement</TitrePanneau>
          <GraphiqueAnneau
            unite="euros"
            centre={{ valeur: euros(d.repartitionModes.reduce((t, m) => t + m.total, 0)), libelle: "au total" }}
            donnees={d.repartitionModes.map((m) => ({ nom: MODES_PAIEMENT[m.mode], valeur: m.total, couleur: COULEURS_MODE[m.mode] }))}
          />
        </Panneau>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <Panneau aria-labelledby="t-recents" className="min-w-0 flex-[2_1_560px] px-0 sm:px-0">
          <TitrePanneau id="t-recents" className="px-6 pb-3">
            Paiements récents
          </TitrePanneau>
          <ul className="cascade-lignes flex flex-col gap-2 px-4 md:hidden">
            {d.paiements.map((p) => {
              const Icone = ICONES_MODE[p.mode]
              return (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-ligne bg-background/60 p-3">
                  <AvatarInitiales prenom={p.eleve.prenom} nom={p.eleve.nom} taille="sm" rond />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-bold">{nomComplet(p.eleve)}</span>
                    <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <Icone aria-hidden="true" className="size-3.5 shrink-0" /> {MODES_PAIEMENT[p.mode]} · {dateCourte(p.date)}
                    </span>
                  </span>
                  <span className="font-extrabold tabular-nums">{euros(p.montant)}</span>
                </li>
              )
            })}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="tabular-nums w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-xs tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-6 py-2.5 text-start font-bold">Élève</th>
                  <th scope="col" className="px-3 py-2.5 text-start font-bold">Objet</th>
                  <th scope="col" className="px-3 py-2.5 text-start font-bold">Mode</th>
                  <th scope="col" className="px-6 py-2.5 text-end font-bold">Montant</th>
                </tr>
              </thead>
              <tbody className="cascade-lignes">
                {d.paiements.map((p) => {
                  const Icone = ICONES_MODE[p.mode]
                  return (
                    <tr key={p.id} className="border-t border-ligne transition-colors hover:bg-background/70">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <AvatarInitiales prenom={p.eleve.prenom} nom={p.eleve.nom} rond />
                          <div className="flex flex-col">
                            <Link href={`/admin/eleves/${p.eleve.id}`} className="font-bold hover:text-lien">
                              {nomComplet(p.eleve)}
                            </Link>
                            <span className="text-xs text-muted-foreground">{dateCourte(p.date)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-encre-2">{p.objet}</td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">
                          <Icone aria-hidden="true" className="size-3.5" /> {MODES_PAIEMENT[p.mode]}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-end font-extrabold">{euros(p.montant)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panneau>

        <Panneau aria-labelledby="t-impayes" className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
          <TitrePanneau id="t-impayes" className="mb-2">
            Soldes à relancer
          </TitrePanneau>
          {d.impayes.length === 0 && <EtatVide titre="Tout est réglé" illustration="trophee" className="py-6" />}
          {d.impayes.map((e, i) => (
            <Apparition key={e.id} delai={i * 0.06} decalage={10}>
              <div className="flex items-center gap-3 border-t border-ligne py-3">
                <AvatarInitiales prenom={e.prenom} nom={e.nom} rond />
                <div className="flex flex-1 flex-col">
                  <Link href={`/admin/eleves/${e.id}`} className="font-bold hover:text-lien">
                    {nomComplet(e)}
                  </Link>
                  <span className="text-sm font-extrabold text-doux-rouge-texte">{euros(e.soldeDu)}</span>
                </div>
                <BoutonRelance eleveId={e.id} prenom={e.prenom} />
              </div>
            </Apparition>
          ))}
        </Panneau>
      </div>
    </>
  )
}
