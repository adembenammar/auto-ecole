import type { Metadata } from "next"
import Link from "next/link"

import { AvatarInitiales } from "@/components/avatar-initiales"
import { PastillePreparation } from "@/components/pastilles"
import { EnTetePage, NoteScores, Panneau } from "@/components/ui-maison"
import { Progress } from "@/components/ui/progress"
import { InscrireEleve } from "@/components/dialogues-gestion"
import { getFormulairesGestion, getListeEleves, nomComplet, nomCourt } from "@/lib/donnees/requetes"
import { STATUT_ELEVE, euros } from "@/lib/libelles"

export const metadata: Metadata = { title: "Élèves" }

export default async function ListeEleves() {
  const [liste, formulaires] = await Promise.all([getListeEleves(), getFormulairesGestion()])

  return (
    <>
      <EnTetePage
        titre="Élèves"
        sousTitre={`${liste.length} élèves inscrits`}
        actions={<InscrireEleve forfaits={formulaires.forfaits} moniteurs={formulaires.moniteurs} />}
      />
      <Panneau className="px-0 py-2 sm:px-0 sm:py-2">
        {/* Téléphone : cartes */}
        <ul className="cascade-lignes flex flex-col gap-3 p-3 md:hidden">
          {liste.map(({ eleve, heures, moniteur, preparation }) => (
            <li key={eleve.id}>
              <Link
                href={`/admin/eleves/${eleve.id}`}
                className="flex flex-col gap-3 rounded-2xl border border-ligne bg-background/60 p-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex items-center gap-3">
                  <AvatarInitiales prenom={eleve.prenom} nom={eleve.nom} rond />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-bold">{nomComplet(eleve)}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {nomCourt(moniteur)} · {heures.effectuees} h / {heures.incluses} h
                    </span>
                  </span>
                  {eleve.soldeDu > 0 && (
                    <span className="text-sm font-extrabold text-doux-rouge-texte tabular-nums">{euros(eleve.soldeDu)}</span>
                  )}
                </span>
                <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-primary to-corail"
                    style={{ width: `${(heures.effectuees / heures.incluses) * 100}%` }}
                  />
                </span>
                {preparation && (
                  <span className="flex flex-wrap gap-2">
                    <PastillePreparation score={preparation.score} />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="tabular-nums w-full min-w-[760px] border-collapse text-sm">
            <caption className="sr-only">Liste des élèves</caption>
            <thead>
              <tr className="text-xs tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-6 py-3 text-start font-bold">Élève</th>
                <th scope="col" className="px-3 py-3 text-start font-bold">Moniteur</th>
                <th scope="col" className="px-3 py-3 text-start font-bold">Heures</th>
                <th scope="col" className="px-3 py-3 text-start font-bold">Solde dû</th>
                <th scope="col" className="px-6 py-3 text-start font-bold">Préparation</th>
              </tr>
            </thead>
            <tbody className="cascade-lignes">
              {liste.map(({ eleve, heures, moniteur, preparation }) => (
                <tr key={eleve.id} className="border-t border-ligne transition-colors hover:bg-background/70">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <AvatarInitiales prenom={eleve.prenom} nom={eleve.nom} rond />
                      <div className="flex flex-col">
                        <Link href={`/admin/eleves/${eleve.id}`} className="font-bold text-foreground hover:text-lien">
                          {nomComplet(eleve)}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          Permis {eleve.categorie} · {eleve.boite} · {STATUT_ELEVE[eleve.statut]}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-encre-2">
                    <span className="flex items-center gap-2">
                      <AvatarInitiales prenom={moniteur.prenom} nom={moniteur.nom} taille="xs" rond />
                      {nomCourt(moniteur)}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex w-40 flex-col gap-1.5">
                      <span className="text-xs font-semibold text-encre-2">
                        {heures.effectuees} h / {heures.incluses} h
                      </span>
                      <Progress
                        value={(heures.effectuees / heures.incluses) * 100}
                        aria-label={`${heures.effectuees} heures effectuées sur ${heures.incluses}`}
                        className="h-2 bg-muted [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-corail"
                      />
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-semibold">
                    {eleve.soldeDu > 0 ? (
                      <span className="text-risque-eleve-fg">{euros(eleve.soldeDu)}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5">
                    {preparation && (
                      <PastillePreparation
                        score={preparation.score}
                        facteurs={preparation.facteurs.map((f) => `${f.sens === "+" ? "Atout" : "À travailler"} : ${f.texte}`)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panneau>
      <NoteScores />
    </>
  )
}
