"use client"

import { useRef, useState, useTransition } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { FileCheck2, FileClock, FileWarning, Loader2, UploadCloud } from "lucide-react"
import { toast } from "sonner"

import { Pastille } from "@/components/pastilles"
import { deposerDocument } from "@/lib/actions/documents"
import type { StatutDocument } from "@/lib/donnees/administratif"
import { dateComplete } from "@/lib/dates"
import { cn } from "@/lib/utils"

const STATUTS: Record<StatutDocument, { ton: "faible" | "moyen" | "eleve"; symbole: string; libelle: string; icone: typeof FileCheck2 }> = {
  valide: { ton: "faible", symbole: "✓", libelle: "Validé", icone: FileCheck2 },
  a_verifier: { ton: "moyen", symbole: "◆", libelle: "En vérification", icone: FileClock },
  manquant: { ton: "eleve", symbole: "▲", libelle: "Manquant", icone: FileWarning },
}

export function Documents({
  eleveId,
  documents,
}: {
  eleveId: string
  documents: { nom: string; statut: StatutDocument; date?: string }[]
}) {
  const [liste, setListe] = useState(documents)
  const [survol, setSurvol] = useState(false)
  const [cible, setCible] = useState(documents.find((d) => d.statut !== "valide")?.nom ?? documents[0]?.nom ?? "")
  const [envoi, demarrer] = useTransition()
  const deposables = liste.filter((d) => d.statut !== "valide")
  const entree = useRef<HTMLInputElement>(null)
  const valides = liste.filter((d) => d.statut === "valide").length

  function deposer(fichier?: File) {
    if (!fichier || !cible) return
    const f = new FormData()
    f.set("eleveId", eleveId)
    f.set("nom", cible)
    f.set("fichier", fichier)
    demarrer(async () => {
      const r = await deposerDocument(f)
      if (entree.current) entree.current.value = ""
      if (!r.ok) {
        toast.error("Dépôt impossible", { description: r.erreur })
        return
      }
      setListe((l) => l.map((d) => (d.nom === cible ? { ...d, statut: "a_verifier", date: r.date } : d)))
      toast.success(`« ${cible} » envoyé`, { description: `${fichier.name} · en attente de vérification par l'auto-école.` })
      const suivante = liste.find((d) => d.statut === "manquant" && d.nom !== cible)
      if (suivante) setCible(suivante.nom)
    })
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <section aria-labelledby="t-liste" className="flex min-w-0 flex-[2_1_520px] flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="t-liste" className="text-lg font-extrabold">
            Pièces du dossier
          </h2>
          <span className="text-sm font-bold text-muted-foreground">
            {valides} / {liste.length} validées
          </span>
        </div>
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            animate={{ width: `${(valides / liste.length) * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full bg-menthe"
          />
        </div>
        <ul className="flex flex-col gap-2">
          {liste.map((d) => {
            const s = STATUTS[d.statut]
            const Icone = s.icone
            return (
              <motion.li
                key={d.nom}
                layout
                className={cn(
                  "flex flex-wrap items-center gap-3 rounded-2xl border p-3 transition-colors",
                  d.statut === "manquant" ? "border-doux-rouge-ligne bg-doux-rouge/60" : "border-ligne"
                )}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-lien">
                  <Icone aria-hidden="true" className="size-5" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="font-bold">{d.nom}</span>
                  <span className="text-xs text-muted-foreground">{d.date ? `Déposé le ${dateComplete(d.date)}` : "À déposer"}</span>
                </span>
                <AnimatePresence mode="wait">
                  <motion.span key={d.statut} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <Pastille ton={s.ton} symbole={s.symbole}>
                      {s.libelle}
                    </Pastille>
                  </motion.span>
                </AnimatePresence>
              </motion.li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="t-depot" className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 rounded-carte border border-border bg-surface p-6 shadow-carte">
        <h2 id="t-depot" className="text-lg font-extrabold">
          Déposer un document
        </h2>
        <label className="flex flex-col gap-2 text-sm font-bold">
          Pièce concernée
          <select
            value={cible}
            onChange={(e) => setCible(e.target.value)}
            className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            {deposables.map((d) => (
              <option key={d.nom} value={d.nom}>
                {d.nom}
                {d.statut === "a_verifier" ? " (remplacer)" : ""}
              </option>
            ))}
          </select>
        </label>
        <motion.button
          type="button"
          disabled={envoi || deposables.length === 0}
          aria-busy={envoi}
          onClick={() => entree.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setSurvol(true)
          }}
          onDragLeave={() => setSurvol(false)}
          onDrop={(e) => {
            e.preventDefault()
            setSurvol(false)
            deposer(e.dataTransfer.files[0])
          }}
          animate={{ scale: survol ? 1.02 : 1 }}
          className={cn(
            "flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-10 text-center outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
            survol ? "border-primary bg-accent" : "border-ligne-forte hover:border-primary hover:bg-accent/50"
          )}
        >
          <motion.span
            animate={{ y: survol ? -6 : [0, -4, 0] }}
            transition={survol ? { duration: 0.2 } : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white"
          >
            {envoi ? <Loader2 aria-hidden="true" className="size-7 animate-spin" /> : <UploadCloud aria-hidden="true" className="size-7" />}
          </motion.span>
          <span className="text-sm font-extrabold">
            {deposables.length === 0 ? "Dossier complet" : envoi ? "Envoi en cours…" : "Glisse ton fichier ici"}
          </span>
          <span className="text-xs text-muted-foreground">ou clique pour le choisir · PDF, JPG ou PNG, 4 Mo max.</span>
        </motion.button>
        <input
          ref={entree}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="sr-only"
          aria-label="Choisir un fichier"
          onChange={(e) => deposer(e.target.files?.[0])}
        />
      </section>
    </div>
  )
}
