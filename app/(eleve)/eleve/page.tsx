import type { Metadata } from "next"
import Link from "next/link"
import { Car, Clock3, CreditCard, FileWarning, Flag, MapPin, MessageSquareQuote, TrendingUp } from "lucide-react"

import { BoutonConfirmerLecon } from "@/components/boutons-actions"
import { Apparition } from "@/components/animations"
import { AvatarInitiales } from "@/components/avatar-initiales"
import { BadgesEleve } from "@/components/badges-eleve"
import { AnneauHeures } from "@/components/graphiques/anneau-heures"
import { Button } from "@/components/ui/button"
import { abregeJour, dateLongue, numeroJour, plageHoraire } from "@/lib/dates"
import { badgesEleve, getEspaceEleve, nomCourt } from "@/lib/donnees/requetes"
import { euros } from "@/lib/libelles"
import { exigerSession } from "@/lib/auth"
import { cn } from "@/lib/utils"

import { BarreCompetence } from "./barre-competence"
import { Reservation } from "./reservation"

export const metadata: Metadata = { title: "Mon espace" }


const CARTE = "rounded-carte border border-border bg-surface shadow-carte"

export default async function EspaceEleve() {
  const eleveId = (await exigerSession(["eleve"])).eleveId!
  const donnees = await getEspaceEleve(eleveId)
  const { eleve, heures, prochaine, preparation, parametres, dernierCommentaire, competences } = donnees
  const progression = Math.round((heures.effectuees / heures.incluses) * 100)

  return (
    <>
      <Apparition decalage={12} className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-bold text-muted-foreground">Salut {eleve.prenom}</span>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
            Ton permis {eleve.categorie}, <span className="texte-degrade">étape par étape</span>
          </h1>
        </div>
        <div className="flex w-full max-w-xs flex-col gap-1.5 sm:w-64">
          <div className="flex justify-between text-xs font-bold text-encre-2">
            <span>Forfait consommé</span>
            <span>{progression} %</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-corail"
              style={{ width: `${progression}%` }}
            />
          </div>
        </div>
      </Apparition>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
        <Apparition delai={0.05} className="h-full">
          <section
            aria-labelledby="t-next"
            className="relative flex h-full flex-col gap-4 overflow-hidden rounded-carte bg-primary p-6 text-white shadow-[0_24px_48px_-24px_rgb(91_63_217/0.8)]"
          >
            <div aria-hidden="true" className="absolute -top-12 -right-10 size-44 rounded-full bg-[#7B62F0] blur-2xl" />
            <div aria-hidden="true" className="absolute -bottom-16 -left-10 size-40 rounded-full bg-corail/30 blur-3xl" />
            <h2 id="t-next" className="relative text-xs font-extrabold tracking-wider text-[#E4DDFF] uppercase">
              Prochaine leçon
            </h2>
            {prochaine ? (
              <>
                <div className="relative flex items-center gap-4">
                  <span className="flex h-[72px] w-16 flex-col items-center justify-center rounded-2xl bg-jaune text-nuit shadow-[0_10px_20px_-10px_rgb(0_0_0/0.4)]">
                    <span className="text-[11px] font-extrabold">{abregeJour(prochaine.debut)}</span>
                    <span className="text-[28px] leading-none font-extrabold">{numeroJour(prochaine.debut)}</span>
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="text-2xl font-extrabold">
                      <span className="sr-only">{dateLongue(prochaine.debut)}, </span>
                      {plageHoraire(prochaine.debut, prochaine.dureeMin).replace("–", " – ")}
                    </span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#E4DDFF]">
                      <span className="inline-flex items-center gap-1">
                        <Car aria-hidden="true" className="size-3.5" />
                        {prochaine.vehicule.modele}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin aria-hidden="true" className="size-3.5" />
                        {prochaine.lieuRdv}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="relative flex items-center gap-2.5 rounded-2xl bg-white/10 p-2.5">
                  <AvatarInitiales prenom={prochaine.moniteur.prenom} nom={prochaine.moniteur.nom} rond />
                  <span className="text-sm font-bold">Avec {nomCourt(prochaine.moniteur)}</span>
                </div>
                <div className="relative mt-auto flex gap-2">
                  <BoutonConfirmerLecon
                    leconId={prochaine.id}
                    dejaConfirmee={Boolean(prochaine.confirmeeLe)}
                    className="h-11 flex-1 rounded-xl bg-white font-extrabold text-nuit hover:bg-white/90 disabled:opacity-80"
                  />
                  {/* Déplacer = annuler (gratuit hors délai) puis réserver un autre créneau */}
                  <Button
                    variant="outline"
                    asChild
                    className="h-11 flex-1 rounded-xl border-white/40 bg-transparent font-bold text-white hover:bg-white/10 hover:text-white"
                  >
                    <Link href="/eleve/lecons">Déplacer</Link>
                  </Button>
                </div>
              </>
            ) : (
              <p className="relative text-sm">Aucune leçon planifiée. Réserve ton prochain créneau ci-dessous.</p>
            )}
          </section>
        </Apparition>

        <Apparition delai={0.1} className="h-full">
          <section aria-labelledby="t-hours" className={cn(CARTE, "flex h-full items-center gap-5 p-6")}>
            <AnneauHeures
              effectuees={heures.effectuees}
              planifiees={heures.planifiees}
              restantes={heures.restantes}
              incluses={heures.incluses}
            />
            <div className="flex flex-col gap-2.5 text-sm">
              <h2 id="t-hours" className="flex items-center gap-2 text-[17px] font-extrabold">
                <Clock3 aria-hidden="true" className="size-4.5 text-lien" /> Mes heures
              </h2>
              {[
                ["bg-corail", `${heures.effectuees} h effectuées`],
                ["bg-jaune", `${heures.planifiees} h planifiées`],
                ["bg-muted border border-input", `${heures.restantes} h restantes`],
              ].map(([c, t]) => (
                <span key={t} className="flex items-center gap-2 font-semibold text-encre-2">
                  <span aria-hidden="true" className={cn("size-2.5 rounded-[3px]", c)} />
                  {t}
                </span>
              ))}
            </div>
          </section>
        </Apparition>

        {/* Seule prédiction visible par l'élève, si l'auto-école l'active (§5.2) */}
        {parametres.afficherEstimationEleve && preparation && (
          <Apparition delai={0.15} className="h-full">
            <section
              aria-labelledby="t-est"
              className="relative flex h-full flex-col gap-3 overflow-hidden rounded-carte bg-doux-vert p-6"
            >
              <div aria-hidden="true" className="absolute -right-8 -bottom-10 size-36 rounded-full bg-menthe/30 blur-2xl" />
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-menthe text-nuit shadow-[0_10px_20px_-10px_rgb(46_196_160/0.9)]">
                <Flag aria-hidden="true" className="size-6" strokeWidth={2.2} />
              </span>
              <h2 id="t-est" className="relative text-xl font-extrabold text-doux-vert-texte">
                Encore environ {preparation.heuresRestantesEstimees} h avant l&apos;examen
              </h2>
              <span className="relative text-[13px] font-semibold text-doux-vert-texte">
                Estimation indicative basée sur ta progression. C&apos;est ton moniteur qui décide de la présentation.
              </span>
            </section>
          </Apparition>
        )}
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <Reservation donnees={donnees} />

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <section aria-labelledby="t-badges" className={cn(CARTE, "flex flex-col gap-3 p-5")}>
            <h2 id="t-badges" className="text-base font-extrabold">
              Mes badges
            </h2>
            <BadgesEleve badges={badgesEleve(eleve, heures.effectuees).slice(0, 3)} compact />
            <Link href="/eleve/progression" className="text-[13px] font-extrabold text-lien hover:underline">
              Voir tous mes badges →
            </Link>
          </section>

          <section aria-labelledby="t-prog" className={cn(CARTE, "flex flex-col gap-4 p-5")}>
            <h2 id="t-prog" className="flex items-center gap-2 text-base font-extrabold">
              <TrendingUp aria-hidden="true" className="size-4.5 text-lien" /> Ma progression
            </h2>
            {competences.map((c, i) => (
              <BarreCompetence key={c.id} libelle={c.libelle} niveau={eleve.competences[c.id]} delai={i * 0.08} />
            ))}
          </section>

          <section aria-labelledby="t-pay" className={cn(CARTE, "flex items-center gap-4 p-5")}>
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                eleve.soldeDu > 0 ? "bg-risque-eleve-bg text-risque-eleve-fg" : "bg-risque-faible-bg text-risque-faible-fg"
              )}
            >
              <CreditCard aria-hidden="true" className="size-5" />
            </span>
            <div className="flex flex-col gap-0.5">
              <h2 id="t-pay" className="text-xs font-bold text-muted-foreground">
                Paiement
              </h2>
              {eleve.soldeDu > 0 ? (
                <span className="text-xl font-extrabold text-risque-eleve-fg">{euros(eleve.soldeDu)} à régler</span>
              ) : (
                <span className="text-lg font-extrabold text-risque-faible-fg">✓ Tout est réglé</span>
              )}
              <Link href="/eleve/paiements" className="text-[13px] font-extrabold text-lien hover:underline">
                Voir mes factures →
              </Link>
            </div>
          </section>

          {eleve.documentsManquants.map((d) => (
            <section
              key={d}
              aria-label={`Document manquant : ${d}`}
              className="flex items-center gap-4 rounded-carte border border-doux-jaune-ligne bg-doux-jaune p-5 shadow-carte"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-jaune text-nuit">
                <FileWarning aria-hidden="true" className="size-5" />
              </span>
              <div className="flex flex-col gap-0.5">
                <h2 className="text-xs font-bold text-doux-jaune-texte">Document manquant</h2>
                <span className="text-base font-extrabold">{d}</span>
                <Link href="/eleve/documents" className="text-[13px] font-extrabold text-lien hover:underline">
                  Déposer le document →
                </Link>
              </div>
            </section>
          ))}

          {dernierCommentaire && (
            <section aria-labelledby="t-comment" className={cn(CARTE, "relative flex flex-col gap-3 overflow-hidden p-5")}>
              <MessageSquareQuote aria-hidden="true" className="absolute -top-2 -right-2 size-20 text-accent" />
              <h2 id="t-comment" className="relative text-xs font-bold text-muted-foreground">
                Dernier mot de ton moniteur
              </h2>
              <p className="relative text-[15px] leading-relaxed font-medium">« {dernierCommentaire.commentaire} »</p>
              <span className="relative flex items-center gap-2 text-[13px] font-semibold text-muted-foreground">
                <AvatarInitiales prenom={dernierCommentaire.moniteur.prenom} nom={dernierCommentaire.moniteur.nom} taille="xs" rond />
                {dernierCommentaire.moniteur.prenom} · {dateLongue(dernierCommentaire.debut).toLowerCase()}
              </span>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}
