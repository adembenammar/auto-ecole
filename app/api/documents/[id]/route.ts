// Consultation d'une pièce déposée : administrateur, ou l'élève propriétaire.
import { readFile } from "node:fs/promises"
import path from "node:path"

import { ROLES_GESTION, lireSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const TYPES: Record<string, string> = { ".pdf": "application/pdf", ".jpg": "image/jpeg", ".png": "image/png" }

export async function GET(_request: Request, ctx: RouteContext<"/api/documents/[id]">) {
  const session = await lireSession()
  if (!session) return new Response("Connexion requise.", { status: 401 })
  const { id } = await ctx.params
  const d = await prisma.document.findUnique({ where: { id } })
  const autorise = ROLES_GESTION.includes(session.role) || (session.role === "eleve" && d?.eleveId === session.eleveId)
  if (!d || !d.fichier || !autorise) return new Response("Document introuvable.", { status: 404 })

  const extension = path.extname(d.fichier)
  const entetes = {
    "Content-Type": d.typeMime ?? TYPES[extension] ?? "application/octet-stream",
    "Content-Disposition": `inline; filename="${encodeURIComponent(d.nom)}${extension}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  }
  // Fichier enregistré en base (cas normal)
  if (d.contenu) return new Response(new Uint8Array(d.contenu), { headers: entetes })

  // Ancien dépôt rangé sur le disque local : le chemin doit rester dans stockage/.
  const racine = path.join(process.cwd(), "stockage")
  const chemin = path.resolve(racine, d.fichier)
  if (!chemin.startsWith(racine + path.sep)) return new Response("Document introuvable.", { status: 404 })
  try {
    return new Response(new Uint8Array(await readFile(chemin)), { headers: entetes })
  } catch {
    return new Response("Fichier absent du stockage.", { status: 404 })
  }
}
