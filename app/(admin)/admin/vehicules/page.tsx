import type { Metadata } from "next"
import { Gauge, ShieldCheck, Wrench } from "lucide-react"

import { Apparition } from "@/components/animations"
import { AvatarInitiales } from "@/components/avatar-initiales"
import { Pastille } from "@/components/pastilles"
import { EnTetePage } from "@/components/ui-maison"
import { dateComplete } from "@/lib/dates"
import { AjouterVehicule } from "@/components/dialogues-gestion"
import { getFormulairesGestion, getVehiculesDetail, nomCourt } from "@/lib/donnees/requetes"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Véhicules" }

const TEINTES = ["#5B3FD9", "#FF6B4A", "#2EC4A0"]

/** Silhouette de voiture (décorative). */
function Silhouette({ couleur }: { couleur: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 90" className="h-24 w-full transition-transform duration-500 group-hover:translate-x-2" fill="none">
      <ellipse cx="110" cy="82" rx="92" ry="6" className="fill-muted" />
      <path d="M22 62 C22 48 34 44 50 42 L70 24 C76 18 84 16 94 16 H134 C144 16 152 20 158 28 L172 42 C190 44 200 50 200 62 V68 H22 Z" fill={couleur} />
      <path d="M78 26 H108 V42 H64 Z M116 26 H136 C142 26 146 29 150 34 L156 42 H116 Z" className="fill-surface" opacity="0.85" />
      <circle cx="62" cy="68" r="14" fill="#1B1446" />
      <circle cx="62" cy="68" r="6" className="fill-muted" />
      <circle cx="162" cy="68" r="14" fill="#1B1446" />
      <circle cx="162" cy="68" r="6" className="fill-muted" />
      <rect x="188" y="52" width="10" height="5" rx="2" fill="#FFC145" />
    </svg>
  )
}

function Echeance({ libelle, jours, date }: { libelle: string; jours: number; date: string }) {
  const ton = jours < 30 ? "eleve" : jours < 90 ? "moyen" : "faible"
  const symbole = ton === "eleve" ? "▲" : ton === "moyen" ? "◆" : "●"
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-background px-3 py-2.5 text-sm">
      <span className="flex flex-col">
        <span className="font-bold">{libelle}</span>
        <span className="text-xs text-muted-foreground">{dateComplete(date)}</span>
      </span>
      <Pastille ton={ton} symbole={symbole}>
        {jours < 0 ? "Dépassé" : `J−${jours}`}
      </Pastille>
    </div>
  )
}

export default async function Vehicules() {
  const [liste, { aujourdhui }] = await Promise.all([getVehiculesDetail(), getFormulairesGestion()])
  return (
    <>
      <EnTetePage
        titre="Véhicules"
        sousTitre={`${liste.length} véhicules · échéances calculées au ${dateComplete(aujourdhui)}`}
        actions={<AjouterVehicule aujourdhui={aujourdhui} />}
      />
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {liste.map(({ vehicule: v, fiche, moniteur, joursAvantControle, joursAvantAssurance, kmAvantRevision, leconsSemaine }, i) => {
          const usage = Math.round((fiche.heuresSemaine / 35) * 100)
          return (
            <Apparition key={v.id} delai={i * 0.08} className="h-full">
              <article className="group flex h-full flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-carte-survol">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col">
                    <h2 className="text-xl font-extrabold">{v.modele}</h2>
                    <span className="text-sm text-muted-foreground">
                      {fiche.annee} · boîte {v.boite} · {v.immatriculation}
                    </span>
                  </div>
                  {fiche.etat === "disponible" ? (
                    <Pastille ton="faible" symbole="✓">Disponible</Pastille>
                  ) : (
                    <Pastille ton="moyen" symbole="◆">En révision</Pastille>
                  )}
                </div>
                <div className="rounded-2xl bg-gradient-to-b from-accent/60 to-transparent px-2 pt-3">
                  <Silhouette couleur={TEINTES[i % TEINTES.length]} />
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-lien">
                      <Gauge aria-hidden="true" className="size-4.5" />
                    </span>
                    <span className="flex flex-col">
                      <strong>{fiche.kilometrage.toLocaleString("fr-FR")} km</strong>
                      <span className="text-xs text-muted-foreground">compteur</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-xl",
                        kmAvantRevision <= 0 ? "bg-doux-rouge text-doux-rouge-texte" : "bg-secondary text-lien"
                      )}
                    >
                      <Wrench aria-hidden="true" className="size-4.5" />
                    </span>
                    <span className="flex flex-col">
                      <strong>{kmAvantRevision <= 0 ? "Révision due" : `${kmAvantRevision.toLocaleString("fr-FR")} km`}</strong>
                      <span className="text-xs text-muted-foreground">avant révision</span>
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Echeance libelle="Contrôle technique" jours={joursAvantControle} date={fiche.controleTechnique} />
                  <Echeance libelle="Assurance" jours={joursAvantAssurance} date={fiche.assurance} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Utilisation cette semaine</span>
                    <span className="text-muted-foreground">
                      {fiche.heuresSemaine} h · {leconsSemaine} leçons
                    </span>
                  </div>
                  <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${usage}%` }} />
                  </div>
                </div>
                {moniteur && (
                  <div className="mt-auto flex items-center gap-2.5 border-t border-ligne pt-4 text-sm">
                    <AvatarInitiales prenom={moniteur.prenom} nom={moniteur.nom} taille="xs" rond />
                    <span className="flex-1">
                      Attribué à <strong>{nomCourt(moniteur)}</strong>
                    </span>
                    <ShieldCheck aria-hidden="true" className="size-4 text-menthe" />
                  </div>
                )}
              </article>
            </Apparition>
          )
        })}
      </div>
    </>
  )
}
