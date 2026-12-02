import type { Metadata } from "next"
import { CreditCard, FileDown, Wallet } from "lucide-react"

import { Apparition } from "@/components/animations"
import { CompteurAnime } from "@/components/compteur-anime"
import { EnTetePage } from "@/components/ui-maison"
import { buttonVariants } from "@/components/ui/button"
import { MODES_PAIEMENT } from "@/lib/donnees/administratif"
import { dateComplete } from "@/lib/dates"
import { exigerSession } from "@/lib/auth"
import { getPaiementsEleve } from "@/lib/donnees/requetes"
import { euros } from "@/lib/libelles"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Paiements" }

export default async function PaiementsEleve() {
  const { eleve, paiements, paye } = await getPaiementsEleve((await exigerSession(["eleve"])).eleveId!)
  const total = eleve.forfait.tarif
  const pct = Math.round((paye / total) * 100)

  return (
    <>
      <EnTetePage titre="Paiements" sousTitre={`${eleve.forfait.libelle} · ${euros(total)}`} />

      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="t-forfait" className="relative overflow-hidden rounded-carte bg-primary p-6 text-white shadow-[0_24px_48px_-24px_rgb(91_63_217/0.8)]">
          <div aria-hidden="true" className="absolute -top-16 -right-10 size-56 rounded-full bg-[#7B62F0] blur-2xl" />
          <div className="relative flex flex-col gap-4">
            <h2 id="t-forfait" className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-[#E4DDFF] uppercase">
              <Wallet aria-hidden="true" className="size-4" /> Mon forfait
            </h2>
            <div className="flex items-end gap-2">
              <CompteurAnime valeur={paye} suffixe=" €" className="text-4xl font-extrabold tracking-tight" />
              <span className="mb-1 text-sm font-bold text-[#E4DDFF]">payés sur {euros(total)}</span>
            </div>
            <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-jaune" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-sm font-semibold text-[#E4DDFF]">{pct} % réglé</span>
          </div>
        </section>
        <section
          aria-labelledby="t-solde"
          className="flex flex-col justify-between gap-4 rounded-carte border border-doux-rouge-ligne bg-doux-rouge p-6 shadow-carte"
        >
          <div className="flex flex-col gap-1">
            <h2 id="t-solde" className="text-sm font-bold text-doux-rouge-texte">
              Reste à payer
            </h2>
            <span className="text-3xl font-extrabold text-doux-rouge-texte">{euros(eleve.soldeDu)}</span>
            <span className="text-xs text-doux-rouge-texte">{eleve.soldeDu > 0 ? "À régler auprès de l'auto-école" : "Dossier à jour"}</span>
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-surface/70 px-3.5 py-2.5 text-xs font-semibold text-encre-2">
            <CreditCard aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Règlement à l&apos;accueil (carte, chèque, espèces) ou par virement. Le paiement en ligne n&apos;est pas proposé.
          </p>
        </section>
      </div>

      <section aria-labelledby="t-hist" className="flex flex-col gap-1 rounded-carte border border-border bg-surface p-6 shadow-carte">
        <h2 id="t-hist" className="mb-3 text-lg font-extrabold">
          Historique et factures
        </h2>
        {paiements.map((p, i) => (
          <Apparition key={p.id} delai={i * 0.06} decalage={10}>
            <div className="flex flex-wrap items-center gap-4 border-t border-ligne py-4">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-doux-vert text-doux-vert-texte">
                <Wallet aria-hidden="true" className="size-5" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="font-extrabold">{p.objet}</span>
                <span className="text-xs text-muted-foreground">
                  {dateComplete(p.date)} · {MODES_PAIEMENT[p.mode]}
                </span>
              </div>
              <span className="font-extrabold">{euros(p.montant)}</span>
              <a
                href={`/api/factures/${p.id}`}
                target="_blank"
                rel="noopener"
                className={cn(buttonVariants({ variant: "outline" }), "h-9 rounded-lg px-3 font-bold")}
              >
                <FileDown aria-hidden="true" /> Facture
              </a>
            </div>
          </Apparition>
        ))}
      </section>
    </>
  )
}
