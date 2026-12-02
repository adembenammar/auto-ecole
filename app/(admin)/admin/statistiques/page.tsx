import type { Metadata } from "next"
import { Award, CalendarCheck, Download, Euro, TrendingDown } from "lucide-react"

import { GraphiqueAbsence, GraphiqueLecons } from "@/components/graphiques/graphiques-activite"
import { GraphiqueAnneau, GraphiqueBarres, GraphiqueCourbe } from "@/components/graphiques/graphiques-gestion"
import { TuileStat } from "@/components/tuile-stat"
import { EnTetePage, Panneau, TitrePanneau } from "@/components/ui-maison"
import { buttonVariants } from "@/components/ui/button"
import { getStatistiques } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Statistiques" }

const COULEURS = ["#5B3FD9", "#FF6B4A", "#2EC4A0"]

export default async function Statistiques() {
  const s = await getStatistiques()
  const totalLecons = s.leconsParSemaine.reduce((t, x) => t + x.lecons, 0)
  return (
    <>
      <EnTetePage
        titre="Statistiques"
        sousTitre="Activité, absences, réussite et chiffre d'affaires"
        actions={
          <>
            <a href="/api/export/statistiques?format=csv" download className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-xl bg-surface px-4 font-bold")}>
              <Download aria-hidden="true" /> CSV
            </a>
            <a href="/api/export/statistiques?format=excel" download className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-xl bg-surface px-4 font-bold")}>
              <Download aria-hidden="true" /> Excel
            </a>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TuileStat icone={CalendarCheck} valeur={totalLecons} libelle="Leçons sur 8 semaines" />
        <TuileStat icone={TrendingDown} valeur={s.tauxAbsenceParSemaine.at(-1)!.taux} decimales={1} suffixe=" %" libelle="Taux d'absence" ton="corail" />
        <TuileStat icone={Award} valeur={s.reussite.at(-1)!.taux} suffixe=" %" libelle="Réussite à l'examen" ton="menthe" />
        <TuileStat icone={Euro} valeur={s.chiffreAffaires.reduce((t, x) => t + x.montant, 0)} suffixe=" €" libelle="CA sur 6 mois" ton="jaune" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panneau aria-labelledby="t-l" className="flex flex-col gap-4">
          <TitrePanneau id="t-l">Leçons par semaine</TitrePanneau>
          <GraphiqueLecons donnees={s.leconsParSemaine} />
        </Panneau>
        <Panneau aria-labelledby="t-a" className="flex flex-col gap-4">
          <TitrePanneau id="t-a">Taux d&apos;absence</TitrePanneau>
          <GraphiqueAbsence donnees={s.tauxAbsenceParSemaine} objectif={s.absenceObjectif} />
        </Panneau>
        <Panneau aria-labelledby="t-r" className="flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <TitrePanneau id="t-r">Réussite à l&apos;examen</TitrePanneau>
            <span className="text-[13px] text-muted-foreground">Part des élèves présentés qui obtiennent le permis</span>
          </div>
          <GraphiqueCourbe donnees={s.reussite} x="mois" y="taux" unite="pourcent" domaine={[50, 80]} />
        </Panneau>
        <Panneau aria-labelledby="t-ca" className="flex flex-col gap-4">
          <TitrePanneau id="t-ca">Chiffre d&apos;affaires</TitrePanneau>
          <GraphiqueBarres donnees={s.chiffreAffaires} x="mois" y="montant" unite="euros" couleur="#2EC4A0" />
        </Panneau>
      </div>
      <Panneau aria-labelledby="t-rep" className="flex flex-col gap-4">
        <TitrePanneau id="t-rep">Heures de leçon par moniteur · semaine en cours</TitrePanneau>
        <GraphiqueAnneau
          unite="heures"
          centre={{ valeur: `${s.repartitionMoniteurs.reduce((t, m) => t + m.heures, 0)} h`, libelle: "planifiées" }}
          donnees={s.repartitionMoniteurs.map((m, i) => ({ nom: m.nom, valeur: m.heures, couleur: COULEURS[i % COULEURS.length] }))}
        />
      </Panneau>
    </>
  )
}
