import { jour, joursEntre, versDate } from "@/lib/dates"
import type { Role } from "@/lib/types"

export type Notification = {
  id: string
  titre: string
  texte: string
  /** Moment relatif à MAINTENANT, déjà rédigé (« il y a 20 min ») */
  quand: string
  lue: boolean
  type: "alerte" | "info" | "succes"
}

/** Notifications d'exemple, insérées dans la base par prisma/seed.ts. */
export const NOTIFICATIONS_EXEMPLE: (Omit<Notification, "id" | "quand"> & { role: Role; creeLe: string })[] = [
  { role: "admin", type: "alerte", titre: "Conflit de véhicule", texte: "Clio 2 réservée deux fois samedi à 11:00.", creeLe: "2026-10-16T10:10", lue: false },
  { role: "admin", type: "info", titre: "Créneau libéré à 15:00", texte: "Lina R. a annulé. 3 élèves en liste d'attente notifiés.", creeLe: "2026-10-16T09:30", lue: false },
  { role: "admin", type: "succes", titre: "Paiement reçu", texte: "Thomas G. a réglé son solde.", creeLe: "2026-10-15T16:00", lue: true },
  { role: "moniteur", type: "alerte", titre: "Leçon à valider", texte: "Yanis H., 09:00–10:00.", creeLe: "2026-10-16T10:00", lue: false },
  { role: "moniteur", type: "info", titre: "Nouvelle réservation", texte: "Mehdi R., samedi 17 à 11:00.", creeLe: "2026-10-16T08:30", lue: false },
  { role: "moniteur", type: "info", titre: "Créneau libéré", texte: "Votre leçon de 15:00 avec Lina R. est annulée.", creeLe: "2026-10-15T17:00", lue: true },
  { role: "eleve", type: "info", titre: "Rappel de leçon", texte: "Lundi 19 à 10:00 avec Karim M.", creeLe: "2026-10-16T09:30", lue: false },
  { role: "eleve", type: "alerte", titre: "Document manquant", texte: "Attestation ASSR 2 à déposer.", creeLe: "2026-10-13T09:00", lue: true },
]

/** « il y a 20 min », « cette nuit », « hier », « il y a 3 jours » */
export function quandRelatif(date: string, maintenant: string) {
  const minutes = Math.round((versDate(maintenant).getTime() - versDate(date).getTime()) / 60_000)
  if (minutes < 1) return "à l'instant"
  if (minutes < 60) return `il y a ${minutes} min`
  const jours = joursEntre(jour(date), jour(maintenant))
  if (jours === 0) return Number(date.slice(11, 13)) < 6 ? "cette nuit" : `il y a ${Math.floor(minutes / 60)} h`
  if (jours === 1) return "hier"
  return `il y a ${jours} jours`
}
