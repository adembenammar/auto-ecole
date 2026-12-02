"use client"

import { useId } from "react"
import { useReducedMotion } from "framer-motion"
import { Area, AreaChart, ResponsiveContainer } from "recharts"

/** Mini-courbe décorative (la tendance est aussi écrite en texte à côté). */
export function Sparkline({ valeurs, couleur }: { valeurs: number[]; couleur: string }) {
  const reduit = useReducedMotion()
  const id = useId().replace(/:/g, "")
  const donnees = valeurs.map((v, i) => ({ i, v }))
  return (
    <div aria-hidden="true" className="h-11 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={donnees} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={couleur} stopOpacity={0.45} />
              <stop offset="100%" stopColor={couleur} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={couleur}
            strokeWidth={2.5}
            fill={`url(#spark-${id})`}
            isAnimationActive={!reduit}
            animationDuration={1100}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
