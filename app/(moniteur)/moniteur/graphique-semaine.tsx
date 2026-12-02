"use client"

import { useReducedMotion } from "framer-motion"
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

type Jour = { libelle: string; heures: number; aujourdhui: boolean }

function Bulle({ active, payload }: { active?: boolean; payload?: { payload: Jour }[] }) {
  if (!active || !payload?.length) return null
  const j = payload[0].payload
  return (
    <div className="rounded-xl bg-encre px-3 py-2 text-xs font-bold text-white shadow-flottante">
      {j.libelle} · {j.heures} h de leçon
    </div>
  )
}

/** Heures de leçon par jour sur la semaine (recharts). */
export function GraphiqueSemaine({ jours }: { jours: Jour[] }) {
  const reduit = useReducedMotion()
  const total = jours.reduce((t, j) => t + j.heures, 0)

  return (
    <figure className="m-0 flex flex-col gap-3">
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={jours} margin={{ top: 8, right: 4, bottom: 0, left: -24 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="#EFECFA" />
            <XAxis
              dataKey="libelle"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5E5880", fontSize: 12, fontWeight: 700 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5E5880", fontSize: 11 }}
              unit=" h"
            />
            <Tooltip cursor={{ fill: "#F3F0FF", radius: 8 }} content={<Bulle />} />
            <Bar dataKey="heures" radius={[8, 8, 8, 8]} isAnimationActive={!reduit} animationDuration={900}>
              {jours.map((j) => (
                <Cell key={j.libelle} fill={j.aujourdhui ? "#FF6B4A" : "#5B3FD9"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        {total} heures de leçon cette semaine :{" "}
        {jours.map((j) => `${j.libelle} ${j.heures} h${j.aujourdhui ? " (aujourd'hui)" : ""}`).join(", ")}.
      </figcaption>
    </figure>
  )
}
