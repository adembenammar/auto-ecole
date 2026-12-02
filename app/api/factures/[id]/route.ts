// Facture (reçu de paiement) imprimable, au format HTML : le navigateur
// l'affiche et permet de l'enregistrer en PDF avec « Imprimer ».
import { ROLES_GESTION, lireSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const echapper = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

const MODES = { carte: "Carte bancaire", virement: "Virement", especes: "Espèces", cheque: "Chèque" } as const

export async function GET(_request: Request, ctx: RouteContext<"/api/factures/[id]">) {
  const session = await lireSession()
  if (!session) return new Response("Connexion requise.", { status: 401 })
  const { id } = await ctx.params
  const [paiement, p] = await Promise.all([
    prisma.paiement.findUnique({ where: { id }, include: { eleve: { include: { forfait: true } } } }),
    prisma.parametres.findUnique({ where: { id: 1 } }),
  ])
  // L'administrateur voit toutes les factures, un élève seulement les siennes.
  const autorise = ROLES_GESTION.includes(session.role) || (session.role === "eleve" && paiement?.eleveId === session.eleveId)
  if (!paiement || !p || !autorise) return new Response("Facture introuvable.", { status: 404 })

  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(paiement.date)
  const montant = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(paiement.montant)
  const numero = `F-${paiement.date.toISOString().slice(0, 7).replace("-", "")}-${paiement.id.slice(-6).toUpperCase()}`
  const e = paiement.eleve

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Facture ${numero}</title>
<style>
  body { font-family: system-ui, sans-serif; color: #1b1446; background: #f7f5ff; margin: 0; padding: 32px 16px; }
  main { max-width: 720px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 40px; box-shadow: 0 10px 30px -15px rgb(27 20 70 / .25); }
  header { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; border-bottom: 2px solid #5b3fd9; padding-bottom: 20px; }
  h1 { margin: 0 0 4px; font-size: 26px; } .muted { color: #5c5680; font-size: 14px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; margin: 28px 0; } th, td { text-align: left; padding: 12px 8px; border-bottom: 1px solid #e6e2f5; }
  th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #5c5680; } td.m, th.m { text-align: right; }
  .total { font-size: 20px; font-weight: 800; text-align: right; } .acquitte { display: inline-block; margin-top: 8px; padding: 4px 12px; border-radius: 999px; background: #ddf5ea; color: #11704a; font-weight: 700; font-size: 13px; }
  button { margin-top: 24px; font: inherit; font-weight: 700; padding: 10px 18px; border-radius: 12px; border: 0; background: #5b3fd9; color: #fff; cursor: pointer; }
  @media print { body { background: #fff; padding: 0; } main { box-shadow: none; } button { display: none; } }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <h1>${echapper(p.nomAutoEcole)}</h1>
      <div class="muted">${echapper(p.adresse || "Adresse à renseigner dans les paramètres")}<br>${echapper(p.telephone)}</div>
    </div>
    <div class="muted" style="text-align:right">
      <strong style="color:#1b1446;font-size:16px">Facture ${numero}</strong><br>
      Date : ${date}<br>
      <span class="acquitte">✓ Acquittée</span>
    </div>
  </header>
  <p class="muted" style="margin-top:24px"><strong style="color:#1b1446">Élève :</strong> ${echapper(`${e.prenom} ${e.nom}`)} · ${echapper(e.email)}<br>
  Formation : ${echapper(e.forfait.libelle)} (catégorie ${e.categorie})</p>
  <table>
    <thead><tr><th>Désignation</th><th>Règlement</th><th class="m">Montant</th></tr></thead>
    <tbody><tr><td>${echapper(paiement.objet)}</td><td>${MODES[paiement.mode]}</td><td class="m">${montant}</td></tr></tbody>
  </table>
  <p class="total">Total réglé : ${montant}</p>
  <p class="muted">Reste à payer sur le dossier à la date d'édition : ${new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(e.soldeDu)}.</p>
  <button type="button" onclick="window.print()">Imprimer ou enregistrer en PDF</button>
</main>
</body>
</html>`

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } })
}
