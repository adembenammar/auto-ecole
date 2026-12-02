// Empreinte des mots de passe avec scrypt (Node), sel aléatoire par compte.
// Format stocké : « scrypt$<sel base64>$<empreinte base64> »
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const scrypt = promisify(scryptCb) as (mdp: string, sel: Buffer, longueur: number) => Promise<Buffer>
const LONGUEUR = 64

export async function hacherMotDePasse(motDePasse: string) {
  const sel = randomBytes(16)
  const empreinte = await scrypt(motDePasse, sel, LONGUEUR)
  return `scrypt$${sel.toString("base64")}$${empreinte.toString("base64")}`
}

export async function verifierMotDePasse(motDePasse: string, stocke: string | null | undefined) {
  if (!stocke) return false
  const [algo, sel, empreinte] = stocke.split("$")
  if (algo !== "scrypt" || !sel || !empreinte) return false
  const attendue = Buffer.from(empreinte, "base64")
  const calculee = await scrypt(motDePasse, Buffer.from(sel, "base64"), attendue.length)
  // Comparaison en temps constant
  return calculee.length === attendue.length && timingSafeEqual(calculee, attendue)
}

/** Règle commune : 8 caractères minimum, au moins une lettre et un chiffre. */
export function motDePasseValide(motDePasse: string) {
  return motDePasse.length >= 8 && motDePasse.length <= 128 && /[a-zA-Z]/.test(motDePasse) && /\d/.test(motDePasse)
}
