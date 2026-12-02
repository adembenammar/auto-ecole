"use client"

import { useReducedMotion } from "framer-motion"
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"

import { CompteurAnime } from "@/components/compteur-anime"

/** Anneau des heures : effectuées, planifiées, restantes (recharts). */
export function AnneauHeures({
  effectuees,
  planifiees,
  restantes,
  incluses,
}: {
  effectuees: number
  planifiees: number
  restantes: number
  incluses: number
}) {
  const reduit = useReducedMotion()
  const donnees = [
    { nom: "effectuées", valeur: effectuees, couleur: "#FF6B4A" },
    { nom: "planifiées", valeur: planifiees, couleur: "#FFC145" },
    { nom: "restantes", valeur: restantes, couleur: "#EFECFA", classe: "fill-muted" },
  ]
  return (
    <div
      role="img"
      aria-label={`${effectuees} heures effectuées, ${planifiees} planifiées et ${restantes} restantes sur ${incluses}`}
      className="relative size-[140px] shrink-0"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={donnees}
            dataKey="valeur"
            nameKey="nom"
            innerRadius={50}
            outerRadius={68}
            startAngle={90}
            endAngle={-270}
            paddingAngle={2}
            cornerRadius={6}
            stroke="none"
            isAnimationActive={!reduit}
            animationDuration={1000}
          >
            {donnees.map((d) => (
              <Cell key={d.nom} fill={d.couleur} className={"classe" in d ? d.classe : undefined} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
        <CompteurAnime valeur={effectuees} suffixe=" h" className="text-2xl font-extrabold text-foreground" />
        <span className="text-[11px] font-bold text-muted-foreground">sur {incluses} h</span>
      </div>
    </div>
  )
}
