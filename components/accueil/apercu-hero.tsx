"use client"

import { motion } from "framer-motion"
import { CalendarDays, TrendingDown } from "lucide-react"

import { Flottant } from "@/components/animations"
import { Pastille } from "@/components/pastilles"

// Aperçu illustratif du tableau de bord (données d'exemple des maquettes).

const PLANNING = [
  { heure: "09:00", nom: "Yanis H.", ton: "moyen" as const, symbole: "◆", texte: "Moyen · 58 %" },
  { heure: "11:00", nom: "Nour A.", ton: "faible" as const, symbole: "●", texte: "Prêt · 84 %" },
  { heure: "14:00", nom: "Inès B.", ton: "eleve" as const, symbole: "▲", texte: "Faible · 18 %" },
  { heure: "16:00", nom: "Lucas P.", ton: "faible" as const, symbole: "●", texte: "Prêt · 76 %" },
]

const BARRES = [38, 52, 46, 64, 58, 72, 82]

function Entree({ delai, children, className }: { delai: number; children: React.ReactNode; className: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: delai, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function ApercuHero() {
  return (
    <div
      role="img"
      aria-label="Aperçu de l'application : 8 leçons aujourd'hui, planning du jour avec la préparation de chaque élève, et une élève prête pour l'examen à 84 %"
      className="relative mx-auto h-[320px] w-full max-w-[540px] sm:h-[500px]"
    >
      <div className="absolute top-0 left-1/2 h-[500px] w-[540px] origin-top -translate-x-1/2 scale-[0.62] sm:scale-100">
      {/* Carte planning (arrière-plan) */}
      <Entree delai={0.15} className="absolute end-0 top-6 w-[340px]">
        <Flottant amplitude={8} duree={7} className="rotate-[3deg]">
          <div className="rounded-[20px] border border-white/60 bg-surface p-5 shadow-flottante">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                <CalendarDays className="size-4 text-lien" aria-hidden="true" />
                Vendredi 16 octobre
              </span>
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground">
                Karim M.
              </span>
            </div>
            <ul className="flex flex-col gap-2.5">
              {PLANNING.map((p) => (
                <li key={p.heure} className="flex items-center gap-3 rounded-xl bg-background px-3 py-2.5">
                  <span className="w-11 text-xs font-extrabold text-muted-foreground">{p.heure}</span>
                  <span className="flex-1 text-sm font-bold text-foreground">{p.nom}</span>
                  <Pastille ton={p.ton} symbole={p.symbole} className="px-2 py-0.5 text-[11px]">
                    {p.texte}
                  </Pastille>
                </li>
              ))}
            </ul>
          </div>
        </Flottant>
      </Entree>

      {/* Carte KPI (premier plan, à gauche) */}
      <Entree delai={0.35} className="absolute start-0 top-[262px] w-[240px]">
        <Flottant amplitude={10} duree={6} delai={0.6} className="-rotate-[4deg]">
          <div className="overflow-hidden rounded-[20px] bg-primary p-5 text-white shadow-flottante">
            <span className="text-xs font-bold text-[#E4DDFF]">Leçons aujourd&apos;hui</span>
            <div className="mt-1 flex items-end justify-between">
              <span className="text-4xl font-extrabold tracking-tight">8</span>
              <span className="mb-1 flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                <TrendingDown className="size-3" aria-hidden="true" /> 6,1 % d&apos;absence
              </span>
            </div>
            <div className="mt-4 flex h-14 items-end gap-1.5" aria-hidden="true">
              {BARRES.map((h, i) => (
                <motion.span
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 0.8, delay: 0.8 + i * 0.07, ease: "easeOut" }}
                  className={i === BARRES.length - 1 ? "flex-1 rounded-md bg-jaune" : "flex-1 rounded-md bg-white/30"}
                />
              ))}
            </div>
          </div>
        </Flottant>
      </Entree>

      {/* Élève prête pour l'examen (petite carte) */}
      <Entree delai={0.55} className="absolute end-0 bottom-2 w-[270px]">
        <Flottant amplitude={6} duree={5} delai={1.2} className="rotate-[-1.5deg]">
          <div className="rounded-2xl border border-[#BFE9D6] bg-surface p-4 shadow-flottante">
            <Pastille ton="faible" symbole="●" className="text-[13px]">
              Nour A. · Prête · 84 %
            </Pastille>
            <p className="mt-2.5 text-xs leading-relaxed text-encre-2">
              Toutes les compétences au niveau 3 ou plus · examen blanc réussi
            </p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-lg bg-encre px-3 py-1.5 text-xs font-bold text-white">Proposer l&apos;examen</span>
              <span className="rounded-lg border border-input px-3 py-1.5 text-xs font-bold text-foreground">
                Voir la fiche
              </span>
            </div>
          </div>
        </Flottant>
      </Entree>
      </div>
    </div>
  )
}
