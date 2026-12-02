"use client"

// Fiche élève, côté administration : vérification des pièces et saisie des examens.
import { useState, useTransition } from "react"
import { Check, ExternalLink, Loader2, X } from "lucide-react"
import { toast } from "sonner"

import { EtatVide } from "@/components/etat-vide"
import { Pastille } from "@/components/pastilles"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { enregistrerExamen, verifierDocument } from "@/lib/actions/dossier"
import { dateComplete } from "@/lib/dates"
import { CHAMP_SELECT } from "@/lib/styles"

type Document = { id: string; nom: string; statut: "valide" | "a_verifier" | "manquant"; date?: string; fichier?: string }

const STATUTS = {
  valide: { ton: "faible" as const, symbole: "✓", libelle: "Validé" },
  a_verifier: { ton: "moyen" as const, symbole: "◆", libelle: "À vérifier" },
  manquant: { ton: "eleve" as const, symbole: "▲", libelle: "Manquant" },
}

export function DocumentsAdmin({ documents }: { documents: Document[] }) {
  const [enCours, demarrer] = useTransition()
  const [aRefuser, setARefuser] = useState<Document | null>(null)
  const aVerifier = documents.filter((d) => d.statut === "a_verifier").length

  function decider(d: Document, decision: "valide" | "refuse", motif?: string) {
    demarrer(async () => {
      const r = await verifierDocument({ documentId: d.id, decision, motif })
      if (!r.ok) {
        toast.error("Décision non enregistrée", { description: r.erreur })
        return
      }
      setARefuser(null)
      toast.success(decision === "valide" ? `« ${d.nom} » validé` : `« ${d.nom} » refusé`, {
        description: decision === "valide" ? "L'élève est prévenu." : "L'élève est prévenu et doit déposer une nouvelle pièce.",
      })
    })
  }

  if (!documents.length) return <EtatVide titre="Aucune pièce demandée" illustration="dossier" className="py-6" />

  return (
    <>
      <p className="mb-2 text-sm font-semibold text-muted-foreground">
        {documents.filter((d) => d.statut === "valide").length} / {documents.length} pièces validées
        {aVerifier > 0 && ` · ${aVerifier} à vérifier`}
      </p>
      <ul className="flex flex-col">
        {documents.map((d) => {
          const s = STATUTS[d.statut]
          return (
            <li key={d.id} className="flex flex-wrap items-center gap-3 border-t border-ligne py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold">{d.nom}</span>
                <span className="text-xs text-muted-foreground">{d.date ? `Déposé le ${dateComplete(d.date)}` : "Pas encore déposé"}</span>
              </span>
              <Pastille ton={s.ton} symbole={s.symbole}>
                {s.libelle}
              </Pastille>
              {d.fichier && (
                <a
                  href={`/api/documents/${d.id}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold text-lien hover:bg-accent"
                >
                  <ExternalLink aria-hidden="true" className="size-4" /> Voir
                </a>
              )}
              {d.statut === "a_verifier" && (
                <span className="flex gap-2">
                  <Button
                    disabled={enCours}
                    onClick={() => decider(d, "valide")}
                    className="h-9 rounded-lg bg-menthe px-3 font-extrabold text-nuit hover:bg-menthe/85"
                  >
                    <Check aria-hidden="true" /> Valider
                  </Button>
                  <Button variant="outline" disabled={enCours} onClick={() => setARefuser(d)} className="h-9 rounded-lg px-3 font-bold">
                    <X aria-hidden="true" /> Refuser
                  </Button>
                </span>
              )}
            </li>
          )
        })}
      </ul>

      <Dialog open={!!aRefuser} onOpenChange={(o) => !o && setARefuser(null)}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Refuser la pièce</DialogTitle>
            <DialogDescription>{aRefuser?.nom} : le motif est envoyé à l&apos;élève.</DialogDescription>
          </DialogHeader>
          <form
            id="f-refus"
            onSubmit={(e) => {
              e.preventDefault()
              if (aRefuser) decider(aRefuser, "refuse", String(new FormData(e.currentTarget).get("motif") ?? ""))
            }}
            className="flex flex-col gap-2"
          >
            <Label htmlFor="motif" className="font-bold">
              Motif
            </Label>
            <Input id="motif" name="motif" required maxLength={200} placeholder="Document illisible, expiré…" className="h-11 rounded-xl bg-background" />
          </form>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setARefuser(null)}>
              Annuler
            </Button>
            <Button type="submit" form="f-refus" disabled={enCours} className="h-11 rounded-xl px-5 font-extrabold">
              {enCours && <Loader2 aria-hidden="true" className="animate-spin" />}
              Refuser la pièce
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function SaisirExamen({ eleveId, aujourdhui, className }: { eleveId: string; aujourdhui: string; className?: string }) {
  const [ouvert, setOuvert] = useState(false)
  const [envoi, demarrer] = useTransition()
  const [type, setType] = useState<"code" | "conduite">("conduite")
  const [date, setDate] = useState(aujourdhui)
  const futur = date > aujourdhui

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const note = String(f.get("note") ?? "")
    demarrer(async () => {
      const r = await enregistrerExamen({
        eleveId,
        type,
        date,
        resultat: futur ? "a_venir" : (f.get("resultat") as "reussi" | "echoue"),
        note: note === "" || futur ? undefined : Number(note),
        commentaire: String(f.get("commentaire") ?? "") || undefined,
      })
      if (!r.ok) {
        toast.error("Examen non enregistré", { description: r.erreur })
        return
      }
      toast.success(futur ? "Examen planifié" : "Résultat enregistré", { description: "L'élève est prévenu dans son espace." })
      setOuvert(false)
    })
  }

  return (
    <>
      <Button variant="outline" className={className} onClick={() => setOuvert(true)}>
        Saisir un examen
      </Button>
      <Dialog open={ouvert} onOpenChange={setOuvert}>
        <DialogContent className="rounded-carte sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">Saisir un examen</DialogTitle>
            <DialogDescription>Date future : examen planifié. Date passée : résultat.</DialogDescription>
          </DialogHeader>
          <form id="f-examen" onSubmit={envoyer} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="ex-type" className="font-bold">
                  Épreuve
                </Label>
                <select id="ex-type" value={type} onChange={(e) => setType(e.target.value as "code" | "conduite")} className={CHAMP_SELECT}>
                  <option value="code">Code</option>
                  <option value="conduite">Conduite</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="ex-date" className="font-bold">
                  Date
                </Label>
                <Input id="ex-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="h-11 rounded-xl bg-background" />
              </div>
            </div>
            {!futur && (
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ex-resultat" className="font-bold">
                    Résultat
                  </Label>
                  <select id="ex-resultat" name="resultat" defaultValue="reussi" className={CHAMP_SELECT}>
                    <option value="reussi">Réussi</option>
                    <option value="echoue">Non obtenu</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ex-note" className="font-bold">
                    {type === "code" ? "Fautes (sur 40)" : "Points (sur 31)"}
                  </Label>
                  <Input id="ex-note" name="note" type="number" min={0} max={type === "code" ? 40 : 31} className="h-11 rounded-xl bg-background" />
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="ex-com" className="font-bold">
                Commentaire (facultatif)
              </Label>
              <Input id="ex-com" name="commentaire" maxLength={300} className="h-11 rounded-xl bg-background" />
            </div>
          </form>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="f-examen" disabled={envoi} className="h-11 rounded-xl px-5 font-extrabold">
              {envoi && <Loader2 aria-hidden="true" className="animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
