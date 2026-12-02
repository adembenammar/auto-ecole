"use client"

import { useReducedMotion } from "framer-motion"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const AXE = { fontSize: 12, fontWeight: 600 }

export type Unite = "euros" | "pourcent" | "heures" | "nombre"

const FORMATS: Record<Unite, (v: number) => string> = {
  euros: (v) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v),
  pourcent: (v) => `${v.toLocaleString("fr-FR")} %`,
  heures: (v) => `${v} h`,
  nombre: (v) => v.toLocaleString("fr-FR"),
}

function Bulle({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean
  payload?: { value: number; name?: string }[]
  label?: string
  format: (v: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-white/10 bg-nuit px-3 py-2 text-xs text-white shadow-flottante">
      {label && <span className="block font-bold text-[#B4AEDB]">{label}</span>}
      <span className="font-extrabold">{format(payload[0].value)}</span>
    </div>
  )
}

function Legende({ texte }: { texte: string }) {
  return <figcaption className="sr-only">{texte}</figcaption>
}

/** Barres verticales ; la dernière valeur peut être mise en avant. */
export function GraphiqueBarres({
  donnees,
  x,
  y,
  unite,
  couleur = "#5B3FD9",
  dernierEnAvant = true,
  hauteur = 224,
}: {
  donnees: Record<string, string | number>[]
  x: string
  y: string
  unite: Unite
  couleur?: string
  dernierEnAvant?: boolean
  hauteur?: number
}) {
  const reduit = useReducedMotion()
  const format = FORMATS[unite]
  return (
    <figure className="m-0">
      <div className="w-full" style={{ height: hauteur }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={donnees} margin={{ top: 8, right: 4, bottom: 0, left: -12 }} barCategoryGap="26%">
            <CartesianGrid vertical={false} />
            <XAxis dataKey={x} tickLine={false} axisLine={false} tick={AXE} />
            <YAxis tickLine={false} axisLine={false} tick={{ ...AXE, fontSize: 11 }} tickFormatter={(v) => format(v).replace(/ €$/, "")} />
            <Tooltip cursor={{ radius: 8 }} content={<Bulle format={format} />} />
            <Bar dataKey={y} radius={[8, 8, 4, 4]} isAnimationActive={!reduit} animationDuration={900}>
              {donnees.map((d, i) => (
                <Cell key={String(d[x])} fill={dernierEnAvant && i === donnees.length - 1 ? "#FF6B4A" : couleur} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Legende texte={donnees.map((d) => `${d[x]} : ${format(Number(d[y]))}`).join(", ")} />
    </figure>
  )
}

/** Courbe simple. */
export function GraphiqueCourbe({
  donnees,
  x,
  y,
  unite,
  couleur = "#2EC4A0",
  domaine,
}: {
  donnees: Record<string, string | number>[]
  x: string
  y: string
  unite: Unite
  couleur?: string
  domaine?: [number, number]
}) {
  const reduit = useReducedMotion()
  const format = FORMATS[unite]
  return (
    <figure className="m-0">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={donnees} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey={x} tickLine={false} axisLine={false} tick={AXE} />
            <YAxis domain={domaine} tickLine={false} axisLine={false} tick={{ ...AXE, fontSize: 11 }} tickFormatter={(v) => format(v)} />
            <Tooltip content={<Bulle format={format} />} />
            <Line
              type="monotone"
              dataKey={y}
              stroke={couleur}
              strokeWidth={3}
              dot={{ r: 3.5, stroke: couleur, strokeWidth: 2 }}
              activeDot={{ r: 6, fill: couleur }}
              isAnimationActive={!reduit}
              animationDuration={1100}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Legende texte={donnees.map((d) => `${d[x]} : ${format(Number(d[y]))}`).join(", ")} />
    </figure>
  )
}

/** Anneau de répartition, avec légende écrite à côté. */
export function GraphiqueAnneau({
  donnees,
  unite,
  centre,
}: {
  donnees: { nom: string; valeur: number; couleur: string }[]
  unite: Unite
  centre?: { valeur: string; libelle: string }
}) {
  const reduit = useReducedMotion()
  const format = FORMATS[unite]
  const total = donnees.reduce((t, d) => t + d.valeur, 0)
  return (
    <figure className="m-0 flex flex-wrap items-center gap-6">
      <div className="relative size-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={donnees}
              dataKey="valeur"
              nameKey="nom"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={3}
              cornerRadius={6}
              stroke="none"
              isAnimationActive={!reduit}
              animationDuration={1000}
            >
              {donnees.map((d) => (
                <Cell key={d.nom} fill={d.couleur} />
              ))}
            </Pie>
            <Tooltip content={<Bulle format={format} />} />
          </PieChart>
        </ResponsiveContainer>
        {centre && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-extrabold">{centre.valeur}</span>
            <span className="text-[11px] font-bold text-muted-foreground">{centre.libelle}</span>
          </div>
        )}
      </div>
      <ul className="flex min-w-[160px] flex-1 flex-col gap-2 text-sm">
        {donnees.map((d) => (
          <li key={d.nom} className="flex items-center gap-2.5">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-[4px]" style={{ background: d.couleur }} />
            <span className="flex-1 font-semibold">{d.nom}</span>
            <span className="font-extrabold">{format(d.valeur)}</span>
            <span className="w-10 text-end text-xs font-bold text-muted-foreground">
              {total ? Math.round((d.valeur / total) * 100) : 0} %
            </span>
          </li>
        ))}
      </ul>
    </figure>
  )
}

/** Couleur d'une barre selon le niveau (toujours accompagnée de la valeur écrite). */
const COULEURS_NIVEAU: Record<number, string> = { 1: "#FF6B4A", 2: "#FFC145", 3: "#5B3FD9", 4: "#2EC4A0" }

/** Niveau de chaque compétence en barres horizontales (échelle 0 à 4), valeur écrite au bout. */
export function BarresCompetences({ donnees }: { donnees: { competence: string; niveau: number }[] }) {
  const reduit = useReducedMotion()
  return (
    <figure className="m-0">
      <div className="w-full" style={{ height: donnees.length * 52 + 28 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={donnees} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }} barCategoryGap="28%">
            <CartesianGrid horizontal={false} />
            <XAxis type="number" domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tickLine={false} axisLine={false} tick={{ ...AXE, fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="competence"
              width={88}
              tickLine={false}
              axisLine={false}
              tick={{ ...AXE, fontSize: 12 }}
            />
            <Tooltip cursor={{ radius: 8 }} content={<Bulle format={(v) => `Niveau ${v} sur 4`} />} />
            <Bar dataKey="niveau" radius={[4, 8, 8, 4]} isAnimationActive={!reduit} animationDuration={900}>
              {donnees.map((d) => (
                <Cell key={d.competence} fill={COULEURS_NIVEAU[d.niveau] ?? "#5B3FD9"} />
              ))}
              <LabelList
                dataKey="niveau"
                position="right"
                formatter={(v) => `${v}/4`}
                className="fill-foreground"
                style={{ fontSize: 13, fontWeight: 800 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Legende texte={donnees.map((d) => `${d.competence} : niveau ${d.niveau} sur 4`).join(", ")} />
    </figure>
  )
}
