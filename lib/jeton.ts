// Jeton de session signé (HMAC-SHA256), lisible par le proxy et par le serveur.
// Le jeton ne contient que des identifiants et le rôle : aucune donnée sensible.
// Web Crypto uniquement, pour fonctionner aussi dans le proxy.
import type { Role } from "@/lib/types"

export const NOM_COOKIE = "ae_session"
/** Durée d'une session : 8 h, ou 30 jours avec « Se souvenir de moi » */
export const DUREE_SESSION_S = 8 * 3600
export const DUREE_SESSION_LONGUE_S = 30 * 24 * 3600

export type Session = {
  /** Identifiant de l'utilisateur */
  uid: string
  role: Role
  prenom: string
  nom: string
  moniteurId?: string
  eleveId?: string
  /** Expiration, en secondes depuis 1970 */
  exp: number
}

const encodeur = new TextEncoder()

function base64url(octets: Uint8Array) {
  let binaire = ""
  for (const o of octets) binaire += String.fromCharCode(o)
  return btoa(binaire).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function depuisBase64url(texte: string) {
  const b64 = texte.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((texte.length + 3) % 4)
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

async function cle() {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET manquante ou trop courte (32 caractères minimum).")
  return crypto.subtle.importKey("raw", encodeur.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"])
}

export async function signerSession(session: Session) {
  const corps = base64url(encodeur.encode(JSON.stringify(session)))
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await cle(), encodeur.encode(corps)))
  return `${corps}.${base64url(signature)}`
}

/** Renvoie la session si la signature est valide et non expirée, sinon null. */
export async function verifierSession(jeton: string | undefined): Promise<Session | null> {
  if (!jeton) return null
  const [corps, signature] = jeton.split(".")
  if (!corps || !signature) return null
  try {
    const valide = await crypto.subtle.verify("HMAC", await cle(), depuisBase64url(signature), encodeur.encode(corps))
    if (!valide) return null
    const session = JSON.parse(new TextDecoder().decode(depuisBase64url(corps))) as Session
    // Un rôle qui n'existe plus (ancien cookie « gerant » / « secretaire ») invalide la session.
    if (!(session.role in ACCUEIL_ROLE)) return null
    return session.exp * 1000 > Date.now() ? session : null
  } catch {
    return null
  }
}

/** Espace de chaque rôle et rôles autorisés par espace */
export const ACCUEIL_ROLE: Record<Role, string> = {
  admin: "/admin",
  moniteur: "/moniteur",
  eleve: "/eleve",
}

export const ROLES_ESPACE: { prefixe: string; roles: Role[] }[] = [
  { prefixe: "/admin", roles: ["admin"] },
  { prefixe: "/moniteur", roles: ["moniteur"] },
  { prefixe: "/eleve", roles: ["eleve"] },
]
