// Export des statistiques : ?format=csv (séparateur virgule) ou ?format=excel
// (CSV au point-virgule avec BOM UTF-8, que Excel ouvre directement avec les accents).
import type { NextRequest } from "next/server"

import { ROLES_GESTION, lireSession } from "@/lib/auth"
import { getStatistiques } from "@/lib/donnees/requetes"

const echapper = (v: string | number, sep: string) => {
  const t = String(v)
  return t.includes(sep) || t.includes('"') || t.includes("\n") ? `"${t.replace(/"/g, '""')}"` : t
}

export async function GET(request: NextRequest) {
  const session = await lireSession()
  if (!session || !ROLES_GESTION.includes(session.role)) return new Response("Accès refusé.", { status: 403 })
  const excel = request.nextUrl.searchParams.get("format") === "excel"
  const sep = excel ? ";" : ","
  const nombre = (n: number) => (excel ? String(n).replace(".", ",") : String(n))
  const s = await getStatistiques()

  const lignes: (string | number)[][] = [
    ["Indicateur", "Période", "Valeur"],
    ...s.leconsParSemaine.map((x) => ["Leçons", x.semaine, x.lecons]),
    ...s.tauxAbsenceParSemaine.map((x) => ["Taux d'absence (%)", x.semaine, nombre(x.taux)]),
    ...s.reussite.map((x) => ["Taux de réussite (%)", x.mois, x.taux]),
    ...s.chiffreAffaires.map((x) => ["Chiffre d'affaires (€)", x.mois, x.montant]),
    ...s.repartitionMoniteurs.map((x) => ["Heures planifiées cette semaine", x.nom, x.heures]),
  ]
  const contenu = lignes.map((l) => l.map((v) => echapper(v, sep)).join(sep)).join("\r\n")

  return new Response((excel ? "﻿" : "") + contenu, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="statistiques-auto-ecole${excel ? "-excel" : ""}.csv"`,
      "Cache-Control": "no-store",
    },
  })
}
