// Rappels automatiques de la veille (modèle « Rappel de leçon (veille) »).
// À appeler une fois par jour, vers 18:00, par une tâche planifiée (cron Vercel,
// planificateur Windows…) avec l'en-tête « Authorization: Bearer <CRON_SECRET> ».
// L'administrateur connecté peut aussi le déclencher (POST depuis l'écran Notifications).
import { timingSafeEqual } from "node:crypto"

import { revalidateTag } from "next/cache"

import { ROLES_GESTION, lireSession } from "@/lib/auth"
import { ajouterJours, versDate } from "@/lib/dates"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { envoyerAEleve } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"

function secretValide(entete: string | null) {
  const attendu = process.env.CRON_SECRET
  if (!attendu || !entete?.startsWith("Bearer ")) return false
  const recu = Buffer.from(entete.slice(7))
  const ref = Buffer.from(attendu)
  return recu.length === ref.length && timingSafeEqual(recu, ref)
}

async function executer() {
  const { rappelVeille } = await prisma.parametres.findUniqueOrThrow({ where: { id: 1 }, select: { rappelVeille: true } })
  if (!rappelVeille) return { envoyes: 0, raison: "Rappel de la veille désactivé dans les paramètres." }
  const modele = await prisma.modeleMessage.findFirst({ where: { nom: "Rappel de leçon (veille)" } })
  if (!modele?.actif) return { envoyes: 0, raison: "Modèle « Rappel de leçon (veille) » désactivé." }

  // Leçons planifiées demain (jour de référence de l'application)
  const demain = ajouterJours(MAINTENANT.slice(0, 10), 1)
  const lecons = await prisma.lecon.findMany({
    where: {
      statut: "planifiee",
      debut: { gte: versDate(demain), lt: versDate(ajouterJours(demain, 1)) },
    },
    include: { moniteur: true },
  })
  // Pas de doublon si la tâche est relancée le même jour
  const dejaEnvoyes = new Set(
    (
      await prisma.envoi.findMany({
        where: { modele: modele.nom, date: { gte: versDate(MAINTENANT.slice(0, 10)) } },
        select: { eleveId: true },
      })
    ).map((e) => e.eleveId)
  )

  const bilan = { envoyes: 0, locaux: 0, echecs: 0 }
  for (const l of lecons) {
    if (dejaEnvoyes.has(l.eleveId)) continue
    const debut = l.debut.toISOString()
    const r = await envoyerAEleve(l.eleveId, modele, {
      moniteur: `${l.moniteur.prenom} ${l.moniteur.nom.charAt(0)}.`,
      heure: debut.slice(11, 16),
      lieu: l.lieuRdv,
    })
    if (r.statut === "envoye") bilan.envoyes++
    else if (r.statut === "local") bilan.locaux++
    else bilan.echecs++
  }
  revalidateTag(TAGS.administratif, "max")
  revalidateTag(TAGS.notifications, "max")
  return { lecons: lecons.length, ...bilan }
}

/** Tâche planifiée */
export async function GET(request: Request) {
  if (!secretValide(request.headers.get("authorization"))) return new Response("Non autorisé.", { status: 401 })
  return Response.json(await executer())
}

/** Déclenchement manuel par l'administrateur */
export async function POST() {
  const session = await lireSession()
  if (!session || !ROLES_GESTION.includes(session.role)) return new Response("Accès refusé.", { status: 403 })
  return Response.json(await executer())
}
