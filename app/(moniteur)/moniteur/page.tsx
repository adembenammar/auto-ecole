import type { Metadata } from "next"
import { CalendarCheck, ClipboardCheck, GraduationCap, type LucideIcon } from "lucide-react"

import { CompteurAnime } from "@/components/compteur-anime"
import { abregeJour, dateLongue } from "@/lib/dates"
import { exigerSession } from "@/lib/auth"
import { getEspaceMoniteur } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

import { GraphiqueSemaine } from "./graphique-semaine"
import { LeconsDuJour } from "./lecons-du-jour"

export const metadata: Metadata = { title: "Leçons du jour" }

export default async function EspaceMoniteur() {
  const utilisateur = await exigerSession(["moniteur"])
  const donnees = await getEspaceMoniteur(utilisateur.moniteurId!)
  const { lecons, aValiderIds, prets, semaine, aujourdhui, moniteur } = donnees

  const chiffres: { n: number; texte: string; icone: LucideIcon; tuile: string }[] = [
    {
      n: lecons.length,
      texte: lecons.length > 1 ? "leçons aujourd'hui" : "leçon aujourd'hui",
      icone: CalendarCheck,
      tuile: "bg-white text-primary",
    },
    { n: aValiderIds.length, texte: "à valider", icone: ClipboardCheck, tuile: "bg-jaune text-nuit" },
    {
      n: prets,
      texte: prets > 1 ? "élèves prêts pour l'examen" : "élève prêt pour l'examen",
      icone: GraduationCap,
      tuile: "bg-menthe text-nuit",
    },
  ]

  const totalSemaine = semaine.reduce((t, j) => t + j.heures, 0)

  return (
    <>
      <header className="relative overflow-hidden rounded-carte bg-primary px-6 py-7 text-white shadow-[0_24px_48px_-24px_rgb(91_63_217/0.8)] sm:px-8">
        <div aria-hidden="true" className="absolute -top-16 -right-10 size-64 rounded-full bg-[#7B62F0] blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-24 left-1/3 size-56 rounded-full bg-corail/40 blur-[70px]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.12)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-bold text-[#E4DDFF]">{dateLongue(aujourdhui)}</span>
            <h1 className="text-3xl font-extrabold tracking-tight">Bonjour {utilisateur.prenom}</h1>
            <span className="text-sm font-medium text-[#E4DDFF]">
              {aValiderIds.length > 0
                ? `${aValiderIds.length} leçon${aValiderIds.length > 1 ? "s" : ""} terminée${aValiderIds.length > 1 ? "s" : ""} attend${aValiderIds.length > 1 ? "ent" : ""} votre validation.`
                : "Tout est à jour pour le moment."}
            </span>
          </div>
          <ul className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3" aria-label="Résumé de la journée">
            {chiffres.map(({ n, texte, icone: Icone, tuile }) => (
              <li
                key={texte}
                className="flex flex-col items-start gap-2 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm sm:min-w-[150px] sm:flex-row sm:items-center sm:gap-3 sm:px-4"
              >
                <span className={cn("flex size-10 items-center justify-center rounded-xl", tuile)}>
                  <Icone aria-hidden="true" className="size-5" />
                </span>
                <span className="flex flex-col leading-tight">
                  <CompteurAnime valeur={n} className="text-2xl font-extrabold" />
                  <span className="text-xs font-bold text-[#E4DDFF]">{texte}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <LeconsDuJour donnees={donnees} />

      <section
        aria-labelledby="t-semaine"
        className="flex flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h2 id="t-semaine" className="text-lg font-extrabold">
              Ma semaine
            </h2>
            <span className="text-sm text-muted-foreground">Heures de leçon par jour · aujourd&apos;hui en corail</span>
          </div>
          <span className="text-sm font-bold text-encre-2">
            <CompteurAnime valeur={totalSemaine} suffixe=" h" className="text-xl font-extrabold text-lien" /> /{" "}
            {moniteur.heuresContrat} h au contrat
          </span>
        </div>
        <GraphiqueSemaine
          jours={semaine.map((j) => ({
            libelle: abregeJour(j.jour).charAt(0) + abregeJour(j.jour).slice(1).toLowerCase(),
            heures: j.heures,
            aujourdhui: j.jour === aujourdhui,
          }))}
        />
      </section>
    </>
  )
}
