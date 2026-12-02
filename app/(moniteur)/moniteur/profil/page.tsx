import type { Metadata } from "next"
import { Award, CalendarCheck, Users } from "lucide-react"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { PreferencesCompte } from "@/components/preferences-compte"
import { TuileStat } from "@/components/tuile-stat"
import { dateComplete } from "@/lib/dates"
import { exigerSession } from "@/lib/auth"
import { getMoniteursDetail } from "@/lib/donnees/requetes"

import { Coordonnees } from "./coordonnees"

export const metadata: Metadata = { title: "Mon profil" }

export default async function Profil() {
  const { moniteurId } = await exigerSession(["moniteur"])
  const detail = (await getMoniteursDetail()).find((m) => m.moniteur.id === moniteurId)!
  const { moniteur: m, fiche, vehicule, eleves, leconsSemaine, preferences } = detail
  return (
    <>
      <header className="relative overflow-hidden rounded-carte bg-encre px-6 py-8 text-white shadow-flottante sm:px-8">
        <div aria-hidden="true" className="absolute -top-20 -right-10 size-72 rounded-full bg-primary/50 blur-[80px]" />
        <div aria-hidden="true" className="absolute -bottom-24 left-1/3 size-56 rounded-full bg-corail/25 blur-[80px]" />
        <div className="relative flex flex-wrap items-center gap-5">
          <AvatarInitiales prenom={m.prenom} nom={m.nom} taille="lg" rond className="size-20 text-2xl ring-4 ring-white/10" />
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] font-extrabold tracking-tight">
              {m.prenom} {m.nom}
            </h1>
            <span className="text-sm text-sidebar-foreground">
              Moniteur depuis le {dateComplete(fiche.depuis)} · {vehicule.modele} ({vehicule.boite})
            </span>
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <TuileStat icone={Users} valeur={eleves.length} libelle="Élèves suivis" />
        <TuileStat icone={CalendarCheck} valeur={leconsSemaine} libelle="Leçons cette semaine" ton="jaune" />
        <TuileStat icone={Award} valeur={fiche.tauxReussite} suffixe=" %" libelle="Réussite de vos élèves" ton="menthe" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="t-coord" className="flex flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte">
          <h2 id="t-coord" className="text-base font-extrabold">
            Coordonnées
          </h2>
          <Coordonnees
            moniteurId={m.id}
            telephone={fiche.telephone}
            email={fiche.email}
            vehicule={`${vehicule.modele} · ${vehicule.immatriculation}`}
          />
        </section>
        <section className="rounded-carte border border-border bg-surface p-6 shadow-carte">
          <PreferencesCompte
            moniteurId={m.id}
            notifications={[
              { id: "n-resa", libelle: "Nouvelle réservation sur mon planning", actif: preferences["n-resa"] ?? true },
              { id: "n-annul", libelle: "Annulation d'une leçon", actif: preferences["n-annul"] ?? true },
              { id: "n-valid", libelle: "Rappel des leçons à valider en fin de journée", actif: preferences["n-valid"] ?? true },
              { id: "n-hebdo", libelle: "Résumé de la semaine le dimanche soir", actif: preferences["n-hebdo"] ?? false },
            ]}
          />
        </section>
      </div>
    </>
  )
}
