import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { EtatVide } from "@/components/etat-vide"
import { GraphiqueCourbe } from "@/components/graphiques/graphiques-gestion"
import { Pastille, PastillePreparation } from "@/components/pastilles"
import { RetourPrediction } from "@/components/retour-prediction"
import { NoteScores, Panneau, TitrePanneau } from "@/components/ui-maison"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { dateComplete, dateCourte } from "@/lib/dates"
import {
  getFicheEleve,
  getIdsEleves,
  nomComplet,
  nomCourt,
} from "@/lib/donnees/requetes"
import { MODES_PAIEMENT } from "@/lib/donnees/administratif"
import { STATUT_ELEVE, STATUT_LECON, euros } from "@/lib/libelles"

import { NouvelleLecon } from "../../planning/dialogues-lecon"
import { DocumentsAdmin, SaisirExamen } from "./dossier"

export async function generateStaticParams() {
  return (await getIdsEleves()).map((id) => ({ id }))
}

export async function generateMetadata({ params }: PageProps<"/admin/eleves/[id]">): Promise<Metadata> {
  const fiche = await getFicheEleve((await params).id)
  return { title: fiche ? nomComplet(fiche.eleve) : "Élève introuvable" }
}

const ONGLETS = ["Paiements", "Documents", "Examens", "Historique"]
const CANAUX = { email: "E-mail", sms: "SMS", notification: "Notification" } as const
const STATUTS_ENVOI = { ouvert: "● Ouvert", envoye: "✓ Envoyé", echec: "▲ Échec", local: "◆ Boîte locale" } as const

type Params = PageProps<"/admin/eleves/[id]">["params"]

// `params` n'est lu que sous <Suspense> : la navigation affiche aussitôt
// le squelette, puis la fiche (navigation instantanée, Cache Components).
export default function FicheEleve({ params }: PageProps<"/admin/eleves/[id]">) {
  return (
    <>
      <Link href="/admin/eleves" className="self-start text-sm font-bold text-lien hover:text-lien-fort">
        <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> Retour aux élèves
      </Link>
      <Suspense fallback={<Squelette />}>
        <ContenuFiche params={params} />
      </Suspense>
    </>
  )
}

function Squelette() {
  return (
    <div aria-busy="true" aria-label="Chargement de la fiche" className="flex flex-col gap-6">
      <div className="h-28 animate-pulse rounded-carte bg-encre/90" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-carte border border-border bg-surface" />
        ))}
      </div>
    </div>
  )
}

async function ContenuFiche({ params }: { params: Params }) {
  const { id } = await params
  const fiche = await getFicheEleve(id)
  if (!fiche) notFound()

  const { eleve, heures, competences, historique, prochaine, preparation, evolution, paiements } = fiche
  const pct = (h: number) => `${(h / heures.incluses) * 100}%`

  return (
    <>
      <header className="relative flex flex-wrap items-center gap-5 overflow-hidden rounded-carte bg-encre px-6 py-7 text-white shadow-flottante sm:px-8">
        <div aria-hidden="true" className="absolute -top-20 -right-16 size-72 rounded-full bg-primary/50 blur-[80px]" />
        <div aria-hidden="true" className="absolute -bottom-24 left-1/4 size-56 rounded-full bg-corail/25 blur-[80px]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
        />
        <AvatarInitiales prenom={eleve.prenom} nom={eleve.nom} taille="lg" className="relative ring-4 ring-white/10" />
        <div className="relative flex flex-[1_1_260px] flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">{nomComplet(eleve)}</h1>
            <span className="rounded-full bg-jaune px-2.5 py-1 text-xs font-extrabold text-nuit">
              {STATUT_ELEVE[eleve.statut]}
            </span>
          </div>
          <span className="text-sm text-sidebar-foreground">
            Permis {eleve.categorie} · boîte {eleve.boite} · inscrit le {dateComplete(eleve.dateInscription)} ·{" "}
            {eleve.telephone} · {eleve.email}
          </span>
        </div>
        <div className="relative flex flex-wrap gap-2.5">
          <SaisirExamen
            eleveId={eleve.id}
            aujourdhui={fiche.aujourdhui}
            className="h-11 border-muted-foreground bg-transparent px-4 font-bold text-white hover:bg-white/10 hover:text-white"
          />
          {(eleve.statut === "en_formation" || eleve.statut === "attente_examen") && (
            <NouvelleLecon
              eleves={[{ id: eleve.id, prenom: eleve.prenom, nom: eleve.nom, moniteurReferentId: eleve.moniteurReferentId }]}
              moniteurs={fiche.moniteurs}
              jourDefaut={fiche.aujourdhui}
              dureeDefaut={fiche.dureeLeconMin}
              libelle="+ Planifier une leçon"
              className="h-11 bg-white px-4 font-extrabold text-nuit hover:bg-white/90"
            />
          )}
        </div>
      </header>

      <Tabs defaultValue="apercu" className="gap-6">
        <TabsList variant="line" aria-label="Sections de la fiche" className="h-auto w-full flex-wrap justify-start gap-1.5 border-b border-border">
          <TabsTrigger value="apercu" className="h-11 flex-none px-3.5 text-sm font-semibold data-active:font-extrabold">Aperçu</TabsTrigger>
          <TabsTrigger value="lecons" className="h-11 flex-none px-3.5 text-sm font-semibold data-active:font-extrabold">Leçons</TabsTrigger>
          {ONGLETS.map((o) => (
            <TabsTrigger key={o} value={o} className="h-11 flex-none px-3.5 text-sm font-semibold data-active:font-extrabold">
              {o}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="apercu" className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          <Panneau aria-labelledby="t-forfait" className="flex flex-col gap-3.5">
            <TitrePanneau id="t-forfait" className="sm:text-base">
              {eleve.forfait.libelle} · {euros(eleve.forfait.tarif)}
            </TitrePanneau>
            <div
              role="img"
              aria-label={`${heures.effectuees} h effectuées, ${heures.planifiees} h planifiées, ${heures.restantes} h restantes`}
              className="flex h-3.5 overflow-hidden rounded-full bg-muted"
            >
              <div style={{ width: pct(heures.effectuees) }} className="bg-primary" />
              <div style={{ width: pct(heures.planifiees) }} className="bg-[#B9A9F5]" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                ["effectuées", heures.effectuees, "text-lien"],
                ["planifiées", heures.planifiees, ""],
                ["restantes", heures.restantes, ""],
              ].map(([libelle, valeur, couleur]) => (
                <div key={libelle as string} className="flex flex-col">
                  <span className={`text-2xl font-extrabold ${couleur}`}>{valeur} h</span>
                  <span className="text-xs font-semibold text-muted-foreground">{libelle}</span>
                </div>
              ))}
            </div>
            {eleve.soldeDu > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-risque-eleve-bg px-3.5 py-2.5 text-sm font-bold text-risque-eleve-fg">
                <span>Solde dû</span>
                <span>{euros(eleve.soldeDu)}</span>
              </div>
            )}
          </Panneau>

          {preparation && (
            <Panneau aria-labelledby="t-prep" className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <TitrePanneau id="t-prep" className="sm:text-base">Préparation à l&apos;examen</TitrePanneau>
                <PastillePreparation score={preparation.score} avecScore={false} />
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-[44px] font-extrabold tracking-tighter text-lien">{preparation.score} %</span>
                <span className="text-sm font-semibold text-encre-2">
                  ≈ {preparation.heuresRestantesEstimees} h avant d&apos;être prêt
                </span>
              </div>
              <div className="flex flex-col gap-1.5 text-[13px] text-encre-2">
                <span className="font-extrabold text-foreground">Ce qui pèse le plus</span>
                {preparation.facteurs.map((f) => (
                  <span key={f.texte}>
                    <span aria-hidden="true">{f.sens === "+" ? "+ " : "− "}</span>
                    <span className="sr-only">{f.sens === "+" ? "Point fort : " : "Point faible : "}</span>
                    {f.texte}
                  </span>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                Visible par l&apos;administrateur et le moniteur. La décision de présenter l&apos;élève reste au moniteur.
              </span>
              <RetourPrediction cible={`preparation:${eleve.id}`} />
            </Panneau>
          )}

          <Panneau aria-labelledby="t-comp" className="flex flex-col gap-3.5">
            <TitrePanneau id="t-comp" className="sm:text-base">Fiche de compétences</TitrePanneau>
            {competences.map((c) => {
              const niveau = eleve.competences[c.id]
              return (
                <div key={c.id} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-bold">{c.libelle}</span>
                    <span className="font-bold text-muted-foreground">{niveau} / 4</span>
                  </div>
                  <div aria-hidden="true" className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className={`h-2 rounded-full ${n <= niveau ? "bg-primary" : "bg-muted"}`} />
                    ))}
                  </div>
                </div>
              )
            })}
          </Panneau>

          <Panneau aria-labelledby="t-evol" className="flex min-w-0 flex-col gap-3 md:col-span-2">
            <div className="flex flex-col gap-0.5">
              <TitrePanneau id="t-evol" className="sm:text-base">Évolution des compétences</TitrePanneau>
              <span className="text-[13px] text-muted-foreground">Niveau moyen sur 4, par semaine</span>
            </div>
            <GraphiqueCourbe donnees={evolution} x="semaine" y="niveau" unite="nombre" couleur="#5B3FD9" domaine={[0, 4]} />
          </Panneau>

          <Panneau aria-labelledby="t-hist" className="col-span-full flex min-w-0 flex-col gap-1">
            <TitrePanneau id="t-hist" className="mb-3 sm:text-base">Dernières leçons</TitrePanneau>
            <Historique lecons={historique.slice(0, 4)} />
          </Panneau>

          <div className="col-span-full">
            <NoteScores />
          </div>
        </TabsContent>

        <TabsContent value="lecons">
          <Panneau aria-label="Toutes les leçons" className="flex flex-col gap-1">
            {prochaine && (
              <p className="pb-2 text-sm">
                Prochaine leçon : <strong>{dateCourte(prochaine.debut)} à {prochaine.debut.slice(11)}</strong> avec{" "}
                {nomCourt(prochaine.moniteur)}
              </p>
            )}
            <Historique lecons={historique} />
          </Panneau>
        </TabsContent>

        <TabsContent value="Paiements">
          <Panneau aria-label="Paiements" className="flex flex-col gap-1">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <TitrePanneau className="sm:text-base">Paiements</TitrePanneau>
              <span className="text-sm font-bold text-muted-foreground">
                {euros(paiements.reduce((t, p) => t + p.montant, 0))} encaissés · {euros(eleve.soldeDu)} restant dû
              </span>
            </div>
            {paiements.length === 0 ? (
              <EtatVide titre="Aucun paiement enregistré" illustration="dossier" className="py-6" />
            ) : (
              paiements.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center gap-3 border-t border-ligne py-3 text-sm">
                  <span className="w-[120px] shrink-0 font-bold">{dateCourte(p.date)}</span>
                  <span className="flex-1 text-encre-2">{p.objet}</span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">{MODES_PAIEMENT[p.mode]}</span>
                  <span className="w-20 text-end font-extrabold">{euros(p.montant)}</span>
                </div>
              ))
            )}
          </Panneau>
        </TabsContent>

        <TabsContent value="Documents">
          <Panneau aria-label="Documents" className="flex flex-col gap-1">
            <TitrePanneau className="mb-1 sm:text-base">Pièces du dossier</TitrePanneau>
            <DocumentsAdmin documents={fiche.documents} />
          </Panneau>
        </TabsContent>

        <TabsContent value="Examens">
          <Panneau aria-label="Examens" className="flex flex-col gap-1">
            <TitrePanneau className="mb-3 sm:text-base">Examens</TitrePanneau>
            {fiche.examens.length === 0 ? (
              <EtatVide titre="Aucun examen saisi" texte="Utilisez « Saisir un examen » en haut de la fiche." illustration="trophee" className="py-6" />
            ) : (
              fiche.examens.map((x) => (
                <div key={x.id} className="flex flex-wrap items-center gap-3 border-t border-ligne py-3 text-sm">
                  <span className="w-[120px] shrink-0 font-bold">{dateCourte(x.date)}</span>
                  <span className="flex-1 font-semibold">
                    {x.type === "code" ? "Code" : "Conduite"}
                    {x.note !== null && (
                      <span className="text-muted-foreground"> · {x.type === "code" ? `${x.note} faute(s) / 40` : `${x.note} pts / 31`}</span>
                    )}
                    {x.commentaire && <span className="block text-xs font-normal text-muted-foreground">{x.commentaire}</span>}
                  </span>
                  <Pastille
                    ton={x.resultat === "reussi" ? "faible" : x.resultat === "echoue" ? "eleve" : "moyen"}
                    symbole={x.resultat === "reussi" ? "✓" : x.resultat === "echoue" ? "✕" : "◆"}
                  >
                    {x.resultat === "reussi" ? "Réussi" : x.resultat === "echoue" ? "Non obtenu" : "À venir"}
                  </Pastille>
                </div>
              ))
            )}
          </Panneau>
        </TabsContent>

        <TabsContent value="Historique">
          <Panneau aria-label="Messages envoyés" className="flex flex-col gap-1">
            <TitrePanneau className="mb-3 sm:text-base">Messages envoyés à l&apos;élève</TitrePanneau>
            {fiche.envois.length === 0 ? (
              <EtatVide titre="Aucun message envoyé" illustration="dossier" className="py-6" />
            ) : (
              fiche.envois.map((e) => (
                <div key={e.id} className="flex flex-wrap items-center gap-3 border-t border-ligne py-3 text-sm">
                  <span className="w-[150px] shrink-0 font-bold">
                    {dateCourte(e.date)} · {e.date.slice(11, 16)}
                  </span>
                  <span className="flex-1 text-encre-2">{e.modele}</span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">{CANAUX[e.canal]}</span>
                  <span className="w-28 text-end text-xs font-bold text-muted-foreground">{STATUTS_ENVOI[e.statut]}</span>
                </div>
              ))
            )}
          </Panneau>
        </TabsContent>
      </Tabs>
    </>
  )
}

function Historique({
  lecons,
}: {
  lecons: NonNullable<Awaited<ReturnType<typeof getFicheEleve>>>["historique"]
}) {
  if (!lecons.length) return <EtatVide titre="Aucune leçon pour l'instant" illustration="voiture" className="py-6" />
  const POINTS: Record<string, string> = {
    effectuee: "bg-menthe",
    absence: "bg-corail",
    annulation_tardive: "bg-jaune",
    annulee: "bg-muted-foreground",
    planifiee: "bg-primary",
  }
  return (
    <ol className="relative flex flex-col gap-4 ps-7 before:absolute before:top-2 before:bottom-2 before:start-[7px] before:w-0.5 before:rounded-full before:bg-ligne-forte">
      {lecons.map((l) => (
        <li key={l.id} className="relative flex flex-col gap-1 text-sm">
          <span
            aria-hidden="true"
            className={`absolute top-1 -start-[26px] size-3.5 rounded-full border-[3px] border-surface ${POINTS[l.statut]}`}
          />
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-extrabold">{dateCourte(l.debut)}</span>
            <span className="font-bold text-encre-2">{STATUT_LECON[l.statut]}</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <AvatarInitiales prenom={l.moniteur.prenom} nom={l.moniteur.nom} taille="xs" rond className="size-5 text-[9px]" />
              {nomCourt(l.moniteur)}
            </span>
          </span>
          {l.commentaire && <span className="text-encre-2">« {l.commentaire} »</span>}
        </li>
      ))}
    </ol>
  )
}
