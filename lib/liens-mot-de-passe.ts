// Liens « choisir un mot de passe » : réinitialisation (1 h) et invitation d'un nouveau compte (72 h).
// Seule l'empreinte SHA-256 du jeton est stockée en base.
import "server-only"

import { createHash, randomBytes } from "node:crypto"

import { prisma } from "@/lib/prisma"

export const empreinteJeton = (jeton: string) => createHash("sha256").update(jeton).digest("hex")

export async function creerLienMotDePasse(utilisateurId: string, dureeHeures: number) {
  const jeton = randomBytes(32).toString("base64url")
  await prisma.jetonReinitialisation.create({
    data: { empreinte: empreinteJeton(jeton), utilisateurId, expireLe: new Date(Date.now() + dureeHeures * 3600_000) },
  })
  return `${process.env.APP_URL ?? "http://localhost:3000"}/reinitialiser?jeton=${jeton}`
}
