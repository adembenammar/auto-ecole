"use client"

import { useReducedMotion } from "framer-motion"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const AXE = { fill: "#5E5880", fontSize: 12, fontWeight: 600 }

function Bulle({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
  format: (v: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl bg-encre px-3 py-2 text-xs text-white shadow-flottante">
      <span className="block font-bold text-[#B4AEDB]">Semaine {label?.slice(1)}</span>
      <span className="font-extrabold">{format(payload[0].value)}</span>
    </div>
  )
}

/** Leçons par semaine (barres), la semaine en cours en corail. */
export function GraphiqueLecons({ donnees }: { donnees: { semaine: string; lecons: number }[] }) {
  const reduit = useReducedMotion()
  return (
    <figure className="m-0">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={donnees} margin={{ top: 8, right: 4, bottom: 0, left: -18 }} barCategoryGap="26%">
            <CartesianGrid vertical={false} stroke="#EFECFA" />
            <XAxis dataKey="semaine" tickLine={false} axisLine={false} tick={AXE} />
            <YAxis tickLine={false} axisLine={false} tick={{ ...AXE, fontSize: 11 }} />
            <Tooltip
              cursor={{ fill: "#F3F0FF", radius: 8 }}
              content={<Bulle format={(v) => `${v} leçons`} />}
            />
            <Bar dataKey="lecons" radius={[8, 8, 4, 4]} isAnimationActive={!reduit} animationDuration={900}>
              {donnees.map((d, i) => (
                <Cell key={d.semaine} fill={i === donnees.length - 1 ? "#FF6B4A" : "#5B3FD9"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        Leçons par semaine : {donnees.map((d) => `${d.semaine} ${d.lecons}`).join(", ")}.
      </figcaption>
    </figure>
  )
}

/** Taux d'absence (courbe) avec la ligne d'objectif −30 %. */
export function GraphiqueAbsence({
  donnees,
  objectif,
}: {
  donnees: { semaine: string; taux: number }[]
  objectif: number
}) {
  const reduit = useReducedMotion()
  const pct = (v: number) => `${v.toLocaleString("fr-FR")} %`
  return (
    <figure className="m-0">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={donnees} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid vertical={false} stroke="#EFECFA" />
            <XAxis dataKey="semaine" tickLine={false} axisLine={false} tick={AXE} />
            <YAxis
              domain={[4, 10]}
              tickLine={false}
              axisLine={false}
              tick={{ ...AXE, fontSize: 11 }}
              tickFormatter={(v) => `${v} %`}
            />
            <Tooltip cursor={{ stroke: "#DCD6F2" }} content={<Bulle format={pct} />} />
            <ReferenceLine
              y={objectif}
              stroke="#11704A"
              strokeDasharray="6 5"
              label={{ value: `Objectif ${pct(objectif)}`, position: "insideBottomLeft", fill: "#11704A", fontSize: 11, fontWeight: 700 }}
            />
            <Line
              type="monotone"
              dataKey="taux"
              stroke="#FF6B4A"
              strokeWidth={3}
              dot={{ r: 3.5, fill: "#FFFFFF", stroke: "#FF6B4A", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "#FF6B4A", stroke: "#FFFFFF", strokeWidth: 2 }}
              isAnimationActive={!reduit}
              animationDuration={1100}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        Taux d&apos;absence par semaine : {donnees.map((d) => `${d.semaine} ${pct(d.taux)}`).join(", ")}. Objectif{" "}
        {pct(objectif)}.
      </figcaption>
    </figure>
  )
}
