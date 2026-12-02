import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, CalendarDays, ChartColumn, TrendingDown, UserPlus, Users } from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { BoutonRelancerEleve } from "@/components/boutons-actions"
import { CarteKpi } from "@/components/carte-kpi"
import { InscrireEleve } from "@/components/dialogues-gestion"
import { EtatVide } from "@/components/etat-vide"
import { GraphiqueAbsence, GraphiqueLecons } from "@/components/graphiques/graphiques-activite"
import { Button } from "@/components/ui/button"
import { dateLongue, heure } from "@/lib/dates"
import { ROLES_GESTION, exigerSession } from "@/lib/auth"
import { JOURS_INACTIVITE, getContexte, getFormulairesGestion, getTableauDeBord, nomComplet, nomCourt } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

import { NouvelleLecon } from "./planning/dialogues-lecon"

export const metadata: Metadata = { title: "Tableau de bord" }

const CARTE = "rounded-carte border border-border bg-surface shadow-carte"

const variationPct = (serie: number[]) => {
  const [a, b] = [serie.at(-2)!, serie.at(-1)!]
  const v = Math.round(((b - a) / a) * 100)
  return `${v >= 0 ? "+" : "−"}${Math.abs(v)} %`
}

export default async function TableauDeBord() {
  const [{ maintenant }, donnees, utilisateur, formulaires] = await Promise.all([
    getContexte(),
    getTableauDeBord(),
    exigerSession(ROLES_GESTION),
    getFormulairesGestion(),
  ])
  const { leconsDuJour, aRelancer, creneauLibere, indicateurs, series } = donnees
  const confirmees = leconsDuJour.filter((l) => l.confirmeeLe).length
  const lecons = series.leconsParSemaine.map((s) => s.lecons)
  const absences = series.tauxAbsenceParSemaine.map((s) => s.taux)
  const baisseAbsence = Math.round((1 - indicateurs.tauxAbsence / series.absenceReference) * 100)

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-muted-foreground">{dateLongue(maintenant)}</span>
          <h1 className="text-[28px] font-extrabold tracking-tight sm:text-[32px]">Bonjour {utilisateur.prenom}</h1>
          <span className="text-sm text-encre-2">
            {leconsDuJour.length > 0
              ? `${leconsDuJour.length} leçon${leconsDuJour.length > 1 ? "s" : ""} prévue${leconsDuJour.length > 1 ? "s" : ""} aujourd'hui, ${confirmees} présence${confirmees > 1 ? "s" : ""} confirmée${confirmees > 1 ? "s" : ""} par les élèves.`
              : "Aucune leçon prévue aujourd'hui."}
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <InscrireEleve
            forfaits={formulaires.forfaits}
            moniteurs={formulaires.moniteurs}
            libelle={
              <>
                <UserPlus aria-hidden="true" /> Inscrire un élève
              </>
            }
            className="h-11 rounded-xl border border-input bg-surface px-4 font-bold text-foreground shadow-carte hover:bg-accent"
          />
          <NouvelleLecon
            eleves={formulaires.eleves}
            moniteurs={formulaires.moniteurs}
            jourDefaut={formulaires.aujourdhui}
            dureeDefaut={formulaires.dureeLeconMin}
            className="h-11 rounded-xl px-4 font-bold shadow-[0_10px_24px_-10px_rgb(91_63_217/0.8)] hover:bg-violet-fonce"
          />
        </div>
      </header>

      <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteKpi
          theme="violet"
          titre="Leçons aujourd'hui"
          valeur={leconsDuJour.length}
          serie={lecons}
          variation={variationPct(lecons)}
          libelleVariation="leçons cette semaine par rapport à la précédente"
          bonneTendance
          detail={`${confirmees} présence${confirmees > 1 ? "s" : ""} confirmée${confirmees > 1 ? "s" : ""}`}
          icone={CalendarDays}
        />
        <CarteKpi
          theme="corail"
          titre="Taux d'occupation"
          valeur={indicateurs.tauxOccupation}
          suffixe=" %"
          serie={series.tauxOccupationParSemaine}
          variation={variationPct(series.tauxOccupationParSemaine)}
          libelleVariation="par rapport à la semaine précédente"
          bonneTendance
          detail="Semaine en cours"
          icone={ChartColumn}
        />
        <CarteKpi
          theme="jaune"
          titre="Élèves actifs"
          valeur={indicateurs.elevesActifs}
          serie={series.elevesActifsParMois}
          variation={variationPct(series.elevesActifsParMois)}
          libelleVariation="par rapport au mois précédent"
          bonneTendance
          detail={`+${indicateurs.nouveauxCeMois} inscriptions ce mois-ci`}
          icone={Users}
        />
        <CarteKpi
          theme="nuit"
          titre="Taux d'absence"
          valeur={indicateurs.tauxAbsence}
          decimales={1}
          suffixe=" %"
          serie={absences}
          variation={`−${baisseAbsence} %`}
          libelleVariation="depuis la mise en service"
          bonneTendance
          detail={`Objectif −30 % · ${series.absenceObjectif.toLocaleString("fr-FR")} %`}
          icone={TrendingDown}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="t-graph-lecons" className={cn(CARTE, "flex flex-col gap-4 p-6")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 id="t-graph-lecons" className="text-lg font-extrabold">
                Leçons par semaine
              </h2>
              <span className="text-[13px] text-muted-foreground">8 dernières semaines · semaine en cours en corail</span>
            </div>
            <span className="text-sm font-bold text-encre-2">
              <strong className="text-xl font-extrabold text-lien">{lecons.at(-1)}</strong> cette semaine
            </span>
          </div>
          <GraphiqueLecons donnees={series.leconsParSemaine} />
        </section>
        <section aria-labelledby="t-graph-abs" className={cn(CARTE, "flex flex-col gap-4 p-6")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 id="t-graph-abs" className="text-lg font-extrabold">
                Taux d&apos;absence
              </h2>
              <span className="text-[13px] text-muted-foreground">
                Référence avant l&apos;application : {series.absenceReference.toLocaleString("fr-FR")} %
              </span>
            </div>
            <span className="rounded-full bg-risque-faible-bg px-2.5 py-1 text-xs font-extrabold text-risque-faible-fg">
              ● −{baisseAbsence} % depuis la rentrée
            </span>
          </div>
          <GraphiqueAbsence donnees={series.tauxAbsenceParSemaine} objectif={series.absenceObjectif} />
        </section>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <section aria-labelledby="t-lecons" className={cn(CARTE, "min-w-0 flex-[2_1_620px] pt-5 pb-2")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-6 pb-3">
            <h2 id="t-lecons" className="text-lg font-extrabold">
              Leçons du jour{" "}
              <span className="text-sm font-semibold text-muted-foreground">· par heure</span>
            </h2>
            <Link href="/admin/planning" className="group inline-flex items-center gap-1 text-sm font-bold text-lien hover:text-lien-fort">
              Voir le planning
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
            </Link>
          </div>
          {leconsDuJour.length === 0 ? (
            <EtatVide titre="Aucune leçon aujourd'hui" illustration="voiture" />
          ) : (
            <>
              {/* Ordinateur : tableau compact */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-sm tabular-nums">
                  <thead>
                    <tr className="text-xs tracking-wide text-muted-foreground uppercase">
                      <th scope="col" className="ps-6 pe-2 py-2.5 text-start font-bold">Heure</th>
                      <th scope="col" className="px-2 py-2.5 text-start font-bold">Élève</th>
                      <th scope="col" className="px-2 py-2.5 text-start font-bold">Moniteur</th>
                      <th scope="col" className="px-2 py-2.5 text-start font-bold">Présence</th>
                      <th scope="col" className="ps-2 pe-6 py-2.5 text-end font-bold">
                        <span className="sr-only">Action</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="cascade-lignes">
                    {leconsDuJour.map((l) => {
                      return (
                        <tr key={l.id} className="border-t border-ligne transition-colors hover:bg-background/70">
                          <td className="ps-6 pe-2 py-3">
                            <span className="rounded-lg bg-background px-2 py-1 font-extrabold">{heure(l.debut)}</span>
                          </td>
                          <td className="px-2 py-3">
                            <div className="flex items-center gap-2.5">
                              <AvatarInitiales prenom={l.eleve.prenom} nom={l.eleve.nom} rond />
                              <div className="flex min-w-0 flex-col">
                                <Link
                                  href={`/admin/eleves/${l.eleve.id}`}
                                  className="font-bold whitespace-nowrap text-foreground hover:text-lien"
                                >
                                  {nomCourt(l.eleve)}
                                </Link>
                                <span className="text-xs whitespace-nowrap text-muted-foreground">
                                  {l.heures.effectuees} h / {l.heures.incluses} h
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-3">
                            <div className="flex flex-col gap-1">
                              <span className="flex items-center gap-1.5 font-semibold whitespace-nowrap text-encre-2">
                                <AvatarInitiales prenom={l.moniteur.prenom} nom={l.moniteur.nom} taille="xs" rond className="size-5 text-[9px]" />
                                {nomCourt(l.moniteur)}
                              </span>
                              <span className="w-fit rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-encre-2">
                                {l.vehicule.modele} · {l.vehicule.boite === "manuelle" ? "BM" : "BA"}
                                <span className="sr-only"> (boîte {l.vehicule.boite})</span>
                              </span>
                            </div>
                          </td>
                          <td className="px-2 py-3">
                            <Presence confirmee={Boolean(l.confirmeeLe)} />
                          </td>
                          <td className="ps-2 pe-6 py-3 text-end whitespace-nowrap">
                            <Button variant="outline" className="h-9 rounded-lg px-3 font-bold" asChild>
                              <Link href={`/admin/eleves/${l.eleve.id}`}>Détails</Link>
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Téléphone : cartes empilées */}
              <ul className="cascade-lignes flex flex-col gap-3 px-4 md:hidden">
                {leconsDuJour.map((l) => {
                  return (
                    <li key={l.id} className="flex flex-col gap-3 rounded-2xl border border-ligne bg-background/60 p-3.5">
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-surface px-2 py-1 text-sm font-extrabold tabular-nums shadow-carte">
                          {heure(l.debut)}
                        </span>
                        <AvatarInitiales prenom={l.eleve.prenom} nom={l.eleve.nom} taille="sm" rond />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <Link href={`/admin/eleves/${l.eleve.id}`} className="truncate font-bold hover:text-lien">
                            {nomComplet(l.eleve)}
                          </Link>
                          <span className="truncate text-xs text-muted-foreground">
                            {nomCourt(l.moniteur)} · {l.vehicule.modele}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <Presence confirmee={Boolean(l.confirmeeLe)} />
                        <Button variant="outline" className="h-10 rounded-lg px-4 font-bold" asChild>
                          <Link href={`/admin/eleves/${l.eleve.id}`}>Détails</Link>
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </section>

        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <section aria-labelledby="t-relance" className={cn(CARTE, "flex flex-col gap-1 p-6")}>
            <div className="mb-2 flex flex-col gap-0.5">
              <h2 id="t-relance" className="text-lg font-extrabold">
                Élèves à relancer
              </h2>
              <span className="text-[13px] text-muted-foreground">
                Sans leçon depuis {JOURS_INACTIVITE} jours ou plus, aucune leçon planifiée
              </span>
            </div>
            {aRelancer.length === 0 && <EtatVide titre="Personne à relancer" illustration="trophee" className="py-6" />}
            {aRelancer.map((r) => (
              <div key={r.eleveId} className="flex flex-col gap-2.5 border-t border-ligne py-3.5">
                <div className="flex items-center gap-3">
                  <AvatarInitiales prenom={r.eleve.prenom} nom={r.eleve.nom} rond />
                  <Link href={`/admin/eleves/${r.eleve.id}`} className="flex-1 text-[15px] font-bold text-foreground hover:text-lien">
                    {nomComplet(r.eleve)}
                  </Link>
                  <span className="rounded-full bg-doux-jaune px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-doux-jaune-texte">
                    {r.jours} j
                  </span>
                </div>
                <span className="text-[13px] text-encre-2">{r.motifs.join(" · ")}</span>
                <div className="flex flex-wrap gap-2">
                  <BoutonRelancerEleve eleveId={r.eleve.id} prenom={r.eleve.prenom} className="h-9 rounded-lg px-3 font-bold" />
                </div>
              </div>
            ))}
          </section>

          {creneauLibere && (
            <section
              aria-labelledby="t-attente"
              className="relative flex flex-col gap-2.5 overflow-hidden rounded-carte border border-doux-jaune-ligne bg-doux-jaune p-6 shadow-carte"
            >
              <div aria-hidden="true" className="absolute -right-10 -bottom-12 size-36 rounded-full bg-jaune/40 blur-2xl" />
              <h2 id="t-attente" className="relative text-base font-extrabold">
                Liste d&apos;attente
              </h2>
              <p className="relative text-sm text-encre-2">
                Créneau libéré aujourd&apos;hui à <strong>{heure(creneauLibere.debut)}</strong> (
                {nomCourt(creneauLibere.moniteur)}, {creneauLibere.vehicule.modele}). {creneauLibere.elevesNotifies}{" "}
                élèves en attente ont été notifiés automatiquement.
              </p>
              <Link href="/admin/planning" className="relative text-sm font-bold text-lien hover:text-lien-fort">
                Attribuer le créneau →
              </Link>
            </section>
          )}

        </div>
      </div>
    </>
  )
}

/** Présence confirmée par l'élève depuis son espace (symbole + texte, pas seulement la couleur). */
function Presence({ confirmee }: { confirmee: boolean }) {
  return confirmee ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-risque-faible-bg px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-risque-faible-fg">
      <span aria-hidden="true">✓</span> Confirmée
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-bold whitespace-nowrap text-muted-foreground">
      <span aria-hidden="true">…</span> En attente
    </span>
  )
}
