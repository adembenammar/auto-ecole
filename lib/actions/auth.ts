"use server"

// Connexion, déconnexion et réinitialisation du mot de passe (F-01).

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"

import {
  ACCUEIL_ROLE,
  DUREE_SESSION_LONGUE_S,
  DUREE_SESSION_S,
  NOM_COOKIE,
  ROLES_ESPACE,
  signerSession,
  type Session,
} from "@/lib/jeton"
import type { Utilisateur } from "@/lib/generated/prisma/client"
import { creerLienMotDePasse, empreinteJeton } from "@/lib/liens-mot-de-passe"
import { envoyerEmail } from "@/lib/messagerie"
import { hacherMotDePasse, motDePasseValide, verifierMotDePasse } from "@/lib/mots-de-passe"
import { prisma } from "@/lib/prisma"
import type { Role } from "@/lib/types"

export type EtatConnexion = { erreur?: string; email?: string } | undefined

async function ouvrirSession(u: Utilisateur, longue: boolean) {
  const duree = longue ? DUREE_SESSION_LONGUE_S : DUREE_SESSION_S
  const session: Session = {
    uid: u.id,
    role: u.role,
    prenom: u.prenom,
    nom: u.nom,
    ...(u.moniteurId && { moniteurId: u.moniteurId }),
    ...(u.eleveId && { eleveId: u.eleveId }),
    exp: Math.floor(Date.now() / 1000) + duree,
  }
  ;(await cookies()).set(NOM_COOKIE, await signerSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: duree,
  })
  await prisma.utilisateur.update({ where: { id: u.id }, data: { derniereConnexion: new Date() } })
}

/** Redirection après connexion : l'adresse demandée si elle appartient à l'espace du rôle. */
function destination(role: Role, suivant: string | null) {
  if (suivant && suivant.startsWith("/") && !suivant.startsWith("//")) {
    const espace = ROLES_ESPACE.find((e) => suivant === e.prefixe || suivant.startsWith(`${e.prefixe}/`))
    if (espace?.roles.includes(role)) return suivant
  }
  return ACCUEIL_ROLE[role]
}

const SchemaConnexion = z.object({
  email: z.email("Adresse e-mail invalide.").transform((e) => e.trim().toLowerCase()),
  mdp: z.string().min(1, "Saisissez votre mot de passe.").max(128),
})

export async function seConnecter(_etat: EtatConnexion, formulaire: FormData): Promise<EtatConnexion> {
  const email = String(formulaire.get("email") ?? "")
  const a = SchemaConnexion.safeParse({ email, mdp: formulaire.get("mdp") })
  if (!a.success) return { erreur: a.error.issues[0]?.message, email }

  const u = await prisma.utilisateur.findUnique({ where: { email: a.data.email } })
  // Même message que le compte existe ou non (pas d'indice pour un attaquant)
  const valide = await verifierMotDePasse(a.data.mdp, u?.motDePasse)
  if (!u || !valide) return { erreur: "Adresse e-mail ou mot de passe incorrect.", email }
  if (!u.actif) return { erreur: "Ce compte est désactivé. Contactez l'auto-école.", email }

  await ouvrirSession(u, formulaire.get("souvenir") === "on")
  redirect(destination(u.role, String(formulaire.get("suivant") ?? "") || null))
}

export async function seDeconnecter() {
  ;(await cookies()).delete(NOM_COOKIE)
  redirect("/connexion")
}

// --- Mot de passe oublié -----------------------------------------------------

export async function demanderReinitialisation(email: string) {
  const a = z.email().safeParse(email.trim().toLowerCase())
  const reponse = { ok: true as const, message: "Si un compte existe pour cette adresse, un lien vient d'être envoyé." }
  if (!a.success) return reponse
  const u = await prisma.utilisateur.findUnique({ where: { email: a.data } })
  if (!u || !u.actif) return reponse

  const lien = await creerLienMotDePasse(u.id, 1)
  await envoyerEmail(
    a.data,
    "Réinitialisation de votre mot de passe",
    `Bonjour ${u.prenom},\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure) :\n${lien}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`
  )
  return reponse
}

export async function reinitialiserMotDePasse(jeton: string, motDePasse: string) {
  if (!motDePasseValide(motDePasse)) {
    return { ok: false as const, erreur: "8 caractères minimum, avec au moins une lettre et un chiffre." }
  }
  const j = await prisma.jetonReinitialisation.findUnique({ where: { empreinte: empreinteJeton(jeton) } })
  if (!j || j.utiliseLe || j.expireLe < new Date()) {
    return { ok: false as const, erreur: "Ce lien n'est plus valable. Refaites une demande." }
  }
  await prisma.$transaction([
    prisma.utilisateur.update({ where: { id: j.utilisateurId }, data: { motDePasse: await hacherMotDePasse(motDePasse) } }),
    prisma.jetonReinitialisation.update({ where: { id: j.id }, data: { utiliseLe: new Date() } }),
  ])
  return { ok: true as const }
}
