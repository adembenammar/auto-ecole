// Couche d'accès à la session (« Data Access Layer ») : tout ce qui dépend de
// l'utilisateur connecté passe par ici, côté serveur uniquement.
import "server-only"

import { connection } from "next/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { NOM_COOKIE, verifierSession, type Session } from "@/lib/jeton"
import { prisma } from "@/lib/prisma"
import type { Role } from "@/lib/types"

export type { Session }

/** Session courante, ou null si personne n'est connecté. */
export async function lireSession(): Promise<Session | null> {
  const jeton = (await cookies()).get(NOM_COOKIE)?.value
  // La validité dépend de l'heure (expiration) : lecture à la requête uniquement.
  await connection()
  const session = await verifierSession(jeton)
  if (!session) return null
  // Un compte supprimé ou désactivé perd l'accès immédiatement, même avec un cookie encore valide.
  const u = await prisma.utilisateur.findUnique({ where: { id: session.uid }, select: { actif: true, role: true } })
  return u?.actif && u.role === session.role ? session : null
}

/**
 * Pour les pages : renvoie la session si l'utilisateur a l'un des rôles
 * demandés, sinon redirige vers la connexion. (Le proxy fait déjà ce contrôle ;
 * celui-ci protège aussi les rendus et les données.)
 */
export async function exigerSession(roles: Role[]): Promise<Session> {
  const session = await lireSession()
  if (!session) redirect("/connexion")
  if (!roles.includes(session.role)) redirect("/connexion?erreur=acces")
  return session
}

/** Erreur renvoyée par une Server Action appelée sans les droits nécessaires. */
export class AccesRefuse extends Error {
  constructor() {
    super("Accès refusé : reconnectez-vous avec un compte autorisé.")
  }
}

/** Pour les Server Actions et les Route Handlers : lève AccesRefuse au lieu de rediriger. */
export async function autoriser(roles: Role[]): Promise<Session> {
  const session = await lireSession()
  if (!session || !roles.includes(session.role)) throw new AccesRefuse()
  return session
}

export const ROLES_GESTION: Role[] = ["admin"]

/** Réponse commune d'une Server Action appelée sans les droits nécessaires. */
export const REFUS = { ok: false as const, erreur: "Accès refusé : reconnectez-vous avec un compte autorisé." }

/** Pour les Server Actions : la session si le rôle est autorisé, sinon null (l'action renvoie REFUS). */
export async function sessionAutorisee(roles: Role[]): Promise<Session | null> {
  const session = await lireSession()
  return session && roles.includes(session.role) ? session : null
}
