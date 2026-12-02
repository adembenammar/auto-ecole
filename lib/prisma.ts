import "server-only"

import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/lib/generated/prisma/client"

// Un seul client par processus : en développement, le rechargement à chaud
// recréerait sinon une connexion à chaque modification.
const globalPourPrisma = globalThis as unknown as { prisma?: PrismaClient }

function creerClient() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL manquante : copiez .env.example en .env.")
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
}

// Après « prisma generate », le module du client est rechargé : une instance créée
// avec l'ancienne classe ne connaît pas les nouvelles tables, on la remplace.
const enCache = globalPourPrisma.prisma
export const prisma = enCache instanceof PrismaClient ? enCache : creerClient()

if (process.env.NODE_ENV !== "production") globalPourPrisma.prisma = prisma
