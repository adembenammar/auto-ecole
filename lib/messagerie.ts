// Envoi réel des e-mails (SMTP, via Nodemailer) et des SMS (API Twilio).
// Sans identifiants configurés, le message est écrit dans stockage/boite-envoi/
// et journalisé avec le statut « local » : rien n'est présenté comme envoyé à tort.
import "server-only"

import { mkdir, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"

import nodemailer, { type Transporter } from "nodemailer"

import { versDate } from "@/lib/dates"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { prisma } from "@/lib/prisma"

export type ResultatEnvoi = { statut: "envoye" | "echec" | "local"; erreur?: string }

const smtpConfigure = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM)
const smsConfigure = () =>
  Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM)

export function etatFournisseurs() {
  return { email: smtpConfigure(), sms: smsConfigure() }
}

let transporteur: Transporter | null = null
function smtp() {
  transporteur ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  })
  return transporteur
}

/** Boîte d'envoi locale (développement). En ligne (Vercel), seul /tmp est inscriptible :
 * le fichier y est temporaire, mais l'envoi reste tracé dans la table Envoi. */
async function deposerLocalement(canal: "email" | "sms", destinataire: string, contenu: string) {
  const racine = process.env.VERCEL ? path.join(tmpdir(), "stockage") : path.join(process.cwd(), "stockage")
  const dossier = path.join(racine, "boite-envoi")
  await mkdir(dossier, { recursive: true })
  const nom = `${new Date().toISOString().replace(/[:.]/g, "-")}-${canal}.txt`
  await writeFile(path.join(dossier, nom), `À : ${destinataire}\n${contenu}\n`, "utf-8")
}

export async function envoyerEmail(destinataire: string, sujet: string, texte: string): Promise<ResultatEnvoi> {
  if (!smtpConfigure()) {
    await deposerLocalement("email", destinataire, `Sujet : ${sujet}\n\n${texte}`)
    return { statut: "local" }
  }
  try {
    await smtp().sendMail({ from: process.env.SMTP_FROM, to: destinataire, subject: sujet, text: texte })
    return { statut: "envoye" }
  } catch (e) {
    return { statut: "echec", erreur: e instanceof Error ? e.message.slice(0, 300) : "Erreur SMTP" }
  }
}

/** Numéro français « 06 12 34 56 78 » → format international « +33612345678 » */
export function numeroInternational(telephone: string) {
  const chiffres = telephone.replace(/[^\d+]/g, "")
  if (chiffres.startsWith("+")) return chiffres
  if (chiffres.startsWith("0") && chiffres.length === 10) return `+33${chiffres.slice(1)}`
  return chiffres
}

export async function envoyerSms(telephone: string, texte: string): Promise<ResultatEnvoi> {
  const destinataire = numeroInternational(telephone)
  if (!smsConfigure()) {
    await deposerLocalement("sms", destinataire, texte)
    return { statut: "local" }
  }
  try {
    const sid = process.env.TWILIO_ACCOUNT_SID!
    const reponse = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: destinataire, From: process.env.TWILIO_FROM!, Body: texte }),
    })
    if (!reponse.ok) {
      const detail = (await reponse.json().catch(() => null)) as { message?: string } | null
      return { statut: "echec", erreur: detail?.message ?? `Twilio : erreur ${reponse.status}` }
    }
    return { statut: "envoye" }
  } catch (e) {
    return { statut: "echec", erreur: e instanceof Error ? e.message.slice(0, 300) : "Erreur SMS" }
  }
}

/** Remplace {prénom}, {heure}… dans un modèle de message. */
export function remplir(modele: string, valeurs: Record<string, string>) {
  return modele.replace(/\{([^}]+)\}/g, (tout, cle: string) => valeurs[cle] ?? tout)
}

/**
 * Envoie un message à un élève selon le canal du modèle et l'inscrit au
 * journal des envois. Le canal « notification » n'envoie rien à l'extérieur :
 * il crée une notification dans l'espace de l'élève.
 */
export async function envoyerAEleve(
  eleveId: string,
  modele: { nom: string; canal: "email" | "sms" | "notification"; texte: string },
  valeurs: Record<string, string> = {},
  sujet = modele.nom
): Promise<ResultatEnvoi> {
  const eleve = await prisma.eleve.findUniqueOrThrow({ where: { id: eleveId } })
  const texte = remplir(modele.texte, { prénom: eleve.prenom, prenom: eleve.prenom, ...valeurs })

  let resultat: ResultatEnvoi
  let destinataire: string | null = null
  if (modele.canal === "email") {
    destinataire = eleve.email
    resultat = await envoyerEmail(eleve.email, sujet, texte)
  } else if (modele.canal === "sms") {
    destinataire = numeroInternational(eleve.telephone)
    resultat = await envoyerSms(eleve.telephone, texte)
  } else {
    await prisma.notification.create({
      data: { role: "eleve", eleveId, type: "info", titre: sujet, texte, creeLe: versDate(MAINTENANT) },
    })
    resultat = { statut: "envoye" }
  }

  await prisma.envoi.create({
    data: {
      date: versDate(MAINTENANT),
      eleveId,
      modele: modele.nom,
      canal: modele.canal,
      statut: resultat.statut,
      destinataire,
      erreur: resultat.erreur ?? null,
    },
  })
  return resultat
}
