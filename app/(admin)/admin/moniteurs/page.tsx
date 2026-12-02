import type { Metadata } from "next"
import { Award, CalendarCheck, Car, Mail, Phone, Users } from "lucide-react"

import { Apparition } from "@/components/animations"
import { AvatarInitiales } from "@/components/avatar-initiales"
import { TuileStat } from "@/components/tuile-stat"
import { EnTetePage } from "@/components/ui-maison"
import { dateComplete, dateCourte, heure } from "@/lib/dates"
import { AjouterMoniteur } from "@/components/dialogues-gestion"
import { getFormulairesGestion, getMoniteursDetail, nomCourt } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Moniteurs" }

const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]
const HEURES = Array.from({ length: 10 }, (_, i) => 8 + i)

export default async function Moniteurs() {
  const [liste, formulaires] = await Promise.all([getMoniteursDetail(), getFormulairesGestion()])
  const totalHeures = liste.reduce((t, m) => t + m.moniteur.heuresSemaine, 0)
  const totalContrat = liste.reduce((t, m) => t + m.moniteur.heuresContrat, 0)
  const reussite = Math.round(liste.reduce((t, m) => t + m.fiche.tauxReussite, 0) / liste.length)

  return (
    <>
      <EnTetePage
        titre="Moniteurs"
        sousTitre={`${liste.length} moniteurs · ${totalHeures} h planifiées sur ${totalContrat} h cette semaine`}
        actions={<AjouterMoniteur vehicules={formulaires.vehicules} />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <TuileStat icone={CalendarCheck} valeur={Math.round((totalHeures / totalContrat) * 100)} suffixe=" %" libelle="Charge de l'équipe" detail="Semaine en cours" />
        <TuileStat icone={Users} valeur={liste.reduce((t, m) => t + m.eleves.length, 0)} libelle="Élèves suivis" detail="Moniteur référent" ton="jaune" />
        <TuileStat icone={Award} valeur={reussite} suffixe=" %" libelle="Réussite moyenne" detail="Élèves présentés" ton="menthe" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3 lg:grid-cols-2">
        {liste.map(({ moniteur: m, fiche, vehicule, eleves, leconsSemaine, prochaine }, i) => {
          const charge = Math.round((m.heuresSemaine / m.heuresContrat) * 100)
          return (
            <Apparition key={m.id} delai={i * 0.08} className="h-full">
              <article className="group flex h-full flex-col overflow-hidden rounded-carte border border-border bg-surface shadow-carte transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-carte-survol">
                <div className="relative overflow-hidden bg-encre px-6 pt-6 pb-14 text-white">
                  <div aria-hidden="true" className="absolute -top-12 -right-12 size-40 rounded-full bg-primary/50 blur-2xl transition-transform duration-500 group-hover:scale-125" />
                  <div className="relative flex items-center gap-4">
                    <AvatarInitiales prenom={m.prenom} nom={m.nom} taille="lg" rond className="ring-4 ring-white/10" />
                    <div className="flex flex-col">
                      <h2 className="text-lg font-extrabold">
                        {m.prenom} {m.nom}
                      </h2>
                      <span className="text-xs text-[#B4AEDB]">Depuis le {dateComplete(fiche.depuis)}</span>
                    </div>
                  </div>
                </div>
                <div className="relative -mt-9 mx-5 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-surface p-3 text-center shadow-carte">
                  {[
                    [`${m.heuresSemaine} h`, "semaine"],
                    [String(leconsSemaine), "leçons"],
                    [`${fiche.tauxReussite} %`, "réussite"],
                  ].map(([v, l]) => (
                    <div key={l} className="flex flex-col">
                      <span className="text-lg font-extrabold">{v}</span>
                      <span className="text-[11px] font-bold text-muted-foreground">{l}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Charge hebdomadaire</span>
                      <span className={charge >= 90 ? "text-doux-rouge-texte" : "text-muted-foreground"}>
                        {charge >= 90 && <span aria-hidden="true">▲ </span>}
                        {charge} %
                      </span>
                    </div>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-corail" style={{ width: `${charge}%` }} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Disponibilités habituelles</span>
                    <div
                      role="img"
                      aria-label={`Disponibilités de ${nomCourt(m)} : ${JOURS.map((j, ji) =>
                        fiche.disponibilites[ji]?.length
                          ? `${j} ${fiche.disponibilites[ji].map(([a, b]) => `${a} h–${b} h`).join(" et ")}`
                          : `${j} absent`
                      ).join(", ")}`}
                      className="grid grid-cols-6 gap-1"
                    >
                      {JOURS.map((j, ji) => (
                        <div key={j} className="flex flex-col gap-0.5">
                          <span className="text-center text-[10px] font-bold text-muted-foreground">{j}</span>
                          {HEURES.map((h) => {
                            const dispo = fiche.disponibilites[ji]?.some(([a, b]) => h >= a && h < b)
                            return (
                              <span
                                key={h}
                                className={cn("h-1.5 rounded-full", dispo ? "bg-menthe" : "bg-muted")}
                              />
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  <ul className="flex flex-col gap-2 text-sm text-encre-2">
                    <li className="flex items-center gap-2">
                      <Car aria-hidden="true" className="size-4 text-lien" /> {vehicule.modele} · {vehicule.boite}
                    </li>
                    <li className="flex items-center gap-2">
                      <Phone aria-hidden="true" className="size-4 text-lien" /> {fiche.telephone}
                    </li>
                    <li className="flex items-center gap-2 break-all">
                      <Mail aria-hidden="true" className="size-4 shrink-0 text-lien" /> {fiche.email}
                    </li>
                  </ul>

                  <div className="mt-auto flex flex-col gap-2 border-t border-ligne pt-4">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Élèves suivis</span>
                    <div className="flex items-center">
                      {eleves.slice(0, 6).map((e) => (
                        <AvatarInitiales
                          key={e.id}
                          prenom={e.prenom}
                          nom={e.nom}
                          taille="sm"
                          rond
                          className="-ms-2 ring-2 ring-surface transition-transform first:ms-0 hover:z-10 hover:-translate-y-1"
                        />
                      ))}
                      {eleves.length > 6 && (
                        <span className="-ms-2 flex size-9 items-center justify-center rounded-full bg-muted text-xs font-extrabold ring-2 ring-surface">
                          +{eleves.length - 6}
                        </span>
                      )}
                      <span className="sr-only">{eleves.map((e) => `${e.prenom} ${e.nom}`).join(", ")}</span>
                    </div>
                    {prochaine && (
                      <span className="text-xs text-muted-foreground">
                        Prochaine leçon : {dateCourte(prochaine.debut)} à {heure(prochaine.debut)} avec {nomCourt(prochaine.eleve)}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            </Apparition>
          )
        })}
      </div>
    </>
  )
}
