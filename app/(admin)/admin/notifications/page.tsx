import type { Metadata } from "next"
import { MailOpen, Send, TriangleAlert } from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { Pastille } from "@/components/pastilles"
import { TuileStat } from "@/components/tuile-stat"
import { EnTetePage, Panneau, TitrePanneau } from "@/components/ui-maison"
import { dateCourte, heure } from "@/lib/dates"
import { getMessages, nomComplet } from "@/lib/donnees/requetes"
import { etatFournisseurs } from "@/lib/messagerie"

import { EnvoiRappels } from "./envoi-rappels"
import { ModelesMessages } from "./modeles-messages"

export const metadata: Metadata = { title: "Notifications" }

const STATUTS = {
  ouvert: { ton: "faible" as const, symbole: "●", libelle: "Ouvert" },
  envoye: { ton: "moyen" as const, symbole: "◆", libelle: "Envoyé" },
  echec: { ton: "eleve" as const, symbole: "▲", libelle: "Échec" },
  local: { ton: "moyen" as const, symbole: "◆", libelle: "Boîte locale" },
}
const CANAUX = { email: "E-mail", sms: "SMS", notification: "Notification" }

export default async function Notifications() {
  const { modeles, journal, tauxOuverture } = await getMessages()
  const echecs = journal.filter((e) => e.statut === "echec").length
  const fournisseurs = etatFournisseurs()

  return (
    <>
      <EnTetePage
        titre="Notifications et relances"
        sousTitre="Rappels envoyés uniquement aux élèves qui ont donné leur accord"
        actions={<EnvoiRappels />}
      />
      {(!fournisseurs.email || !fournisseurs.sms) && (
        <p role="status" className="rounded-xl border border-[#F0D58A] bg-risque-moyen-bg px-4 py-3 text-sm font-semibold text-risque-moyen-fg">
          <span aria-hidden="true">◆ </span>
          {!fournisseurs.email && !fournisseurs.sms
            ? "Aucun fournisseur configuré"
            : !fournisseurs.email
              ? "Fournisseur d'e-mail non configuré"
              : "Fournisseur SMS non configuré"}{" "}
          : les messages sont déposés dans la boîte locale (stockage/boite-envoi) au lieu d&apos;être envoyés. Renseignez SMTP_* et
          TWILIO_* dans .env pour les envoyer réellement.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <TuileStat icone={Send} valeur={journal.length} libelle="Messages envoyés" detail="48 dernières heures" />
        <TuileStat icone={MailOpen} valeur={tauxOuverture} suffixe=" %" libelle="Taux d'ouverture" ton="menthe" />
        <TuileStat icone={TriangleAlert} valeur={echecs} libelle="Échec d'envoi" detail="Adresse e-mail à vérifier" ton="corail" />
      </div>

      <section aria-labelledby="t-modeles" className="flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <TitrePanneau id="t-modeles">Modèles de messages</TitrePanneau>
          <span className="text-[13px] text-muted-foreground">
            Les variables entre accolades sont remplacées automatiquement à l&apos;envoi.
          </span>
        </div>
        <ModelesMessages modeles={modeles} />
      </section>

      <Panneau aria-labelledby="t-journal" className="px-0 sm:px-0">
        <TitrePanneau id="t-journal" className="px-6 pb-3">
          Journal des envois
        </TitrePanneau>
        <ul className="cascade-lignes flex flex-col gap-2 px-4 md:hidden">
          {journal.map((e) => {
            const s = STATUTS[e.statut]
            return (
              <li key={e.id} className="flex flex-col gap-2 rounded-2xl border border-ligne bg-background/60 p-3">
                <span className="flex items-center gap-3">
                  <AvatarInitiales prenom={e.eleve.prenom} nom={e.eleve.nom} taille="sm" rond />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-bold">{nomComplet(e.eleve)}</span>
                    <span className="text-xs text-muted-foreground">
                      {CANAUX[e.canal]} · {dateCourte(e.date)} · {heure(e.date)}
                    </span>
                  </span>
                  <Pastille ton={s.ton} symbole={s.symbole}>
                    {s.libelle}
                  </Pastille>
                </span>
                <span className="text-sm text-encre-2">{e.modele}</span>
              </li>
            )
          })}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="tabular-nums w-full min-w-[620px] text-sm">
            <thead>
              <tr className="text-xs tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-6 py-2.5 text-start font-bold">Élève</th>
                <th scope="col" className="px-3 py-2.5 text-start font-bold">Message</th>
                <th scope="col" className="px-3 py-2.5 text-start font-bold">Canal</th>
                <th scope="col" className="px-6 py-2.5 text-start font-bold">Statut</th>
              </tr>
            </thead>
            <tbody className="cascade-lignes">
              {journal.map((e) => {
                const s = STATUTS[e.statut]
                return (
                  <tr key={e.id} className="border-t border-ligne transition-colors hover:bg-background/70">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <AvatarInitiales prenom={e.eleve.prenom} nom={e.eleve.nom} taille="sm" rond />
                        <div className="flex flex-col">
                          <span className="font-bold">{nomComplet(e.eleve)}</span>
                          <span className="text-xs text-muted-foreground">
                            {dateCourte(e.date)} · {heure(e.date)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-encre-2">{e.modele}</td>
                    <td className="px-3 py-3 font-semibold">{CANAUX[e.canal]}</td>
                    <td className="px-6 py-3">
                      <Pastille ton={s.ton} symbole={s.symbole}>
                        {s.libelle}
                      </Pastille>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panneau>
    </>
  )
}
