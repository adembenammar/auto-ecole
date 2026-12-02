"use server"

// Écritures sur les leçons : réservation par l'élève (F-20 à F-23), création,
// déplacement et rappel par l'administrateur, annulation par l'élève, validation
// par le moniteur (F-31 à F-34). Toutes les règles sont vérifiées ici, côté
// serveur : l'interface ne fait que les afficher.
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, ROLES_GESTION, sessionAutorisee } from "@/lib/auth"
import { ajouterMinutes, heureNum, jour, jourSemaine, versDate } from "@/lib/dates"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import type { Prisma } from "@/lib/generated/prisma/client"
import { envoyerAEleve } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"
import { enHeures, horairesParJour } from "@/lib/services/horaires"

export type Resultat<T = undefined> = { ok: true; donnees?: T } | { ok: false; erreur: string }

const DATE_LOCALE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
const DateLocale = z.string().regex(DATE_LOCALE, "Date invalide")

/** Statuts qui occupent un créneau (une leçon annulée le libère). */
const OCCUPANTS = ["planifiee", "effectuee", "absence", "annulation_tardive"] as const
/** Statuts décomptés du forfait (F-31, F-32). */
const DECOMPTES = ["planifiee", "effectuee", "absence", "annulation_tardive"] as const

class ErreurMetier extends Error {}

/** Demande au service ML de recalculer les scores ; ignoré si le service n'est pas lancé. */
async function rafraichirScoresML() {
  try {
    await fetch(`${process.env.ML_URL ?? "http://127.0.0.1:8000"}/recalculer`, {
      method: "POST",
      headers: { "X-Cle-Service": process.env.ML_CLE ?? "" },
      signal: AbortSignal.timeout(5_000),
    })
  } catch {
    // Service ML arrêté : les scores seront recalculés au prochain passage.
  }
}

type Tx = Prisma.TransactionClient

function erreur(e: unknown, contexte: string, message: string): Resultat<never> {
  if (e instanceof ErreurMetier) return { ok: false, erreur: e.message }
  console.error(contexte, e)
  return { ok: false, erreur: message }
}

/** Créneau futur, dans les horaires du jour (F-20). */
async function verifierHoraires(tx: Tx, debut: string, duree: number) {
  if (debut <= MAINTENANT) throw new ErreurMetier("Ce créneau est déjà passé.")
  const p = await tx.parametres.findUniqueOrThrow({ where: { id: 1 } })
  const js = jourSemaine(debut)
  if (js === 6) throw new ErreurMetier("L'auto-école est fermée le dimanche.")
  const h = horairesParJour(p)[js]
  const de = heureNum(debut)
  if (de < enHeures(h.ouverture) || de + duree / 60 > enHeures(h.fermeture)) {
    throw new ErreurMetier(`Ce créneau est en dehors des horaires (${h.ouverture}–${h.fermeture}).`)
  }
}

/**
 * F-23 : pas de chevauchement pour le moniteur, le véhicule ou l'élève, ni
 * pendant une indisponibilité du moniteur.
 */
async function verifierCreneau(
  tx: Tx,
  c: { moniteurId: string; vehiculeId: string; eleveId: string; debut: string; duree: number; sauf?: string }
) {
  const debutDate = versDate(c.debut)
  const finDate = versDate(ajouterMinutes(c.debut, c.duree))
  const debutJour = versDate(jour(c.debut))
  const finJour = new Date(debutJour.getTime() + 86_400_000)
  const chevauche = (d: Date, minutes: number) => d < finDate && debutDate < new Date(d.getTime() + minutes * 60_000)

  const memeJour = await tx.lecon.findMany({
    where: {
      debut: { gte: debutJour, lt: finJour },
      statut: { in: [...OCCUPANTS] },
      ...(c.sauf && { id: { not: c.sauf } }),
      OR: [{ moniteurId: c.moniteurId }, { vehiculeId: c.vehiculeId }, { eleveId: c.eleveId }],
    },
  })
  const conflit = memeJour.find((l) => chevauche(l.debut, l.dureeMin))
  if (conflit) {
    throw new ErreurMetier(
      conflit.eleveId === c.eleveId
        ? "L'élève a déjà une leçon à cette heure-là."
        : conflit.moniteurId === c.moniteurId
          ? "Le moniteur a déjà une leçon sur ce créneau."
          : "Le véhicule est déjà utilisé sur ce créneau."
    )
  }
  const indispo = await tx.indisponibilite.findMany({
    where: { moniteurId: c.moniteurId, debut: { gte: debutJour, lt: finJour } },
  })
  if (indispo.some((i) => chevauche(i.debut, i.dureeMin))) {
    throw new ErreurMetier("Le moniteur est indisponible sur ce créneau.")
  }
}

/** F-33 : heures restantes au forfait, leçons planifiées comprises. */
async function verifierForfait(tx: Tx, eleveId: string, duree: number) {
  const eleve = await tx.eleve.findUniqueOrThrow({ where: { id: eleveId }, include: { forfait: true } })
  if (eleve.statut !== "en_formation" && eleve.statut !== "attente_examen") {
    throw new ErreurMetier("Ce dossier ne permet plus de réserver.")
  }
  const somme = await tx.lecon.aggregate({ where: { eleveId, statut: { in: [...DECOMPTES] } }, _sum: { dureeMin: true } })
  const restantes = eleve.forfait.heuresIncluses - eleve.heuresAvantHistorique - (somme._sum.dureeMin ?? 0) / 60
  if (restantes < duree / 60) throw new ErreurMetier("Le forfait ne contient plus assez d'heures.")
  return eleve
}

const nomCourt = (p: { prenom: string; nom: string }) => `${p.prenom} ${p.nom.charAt(0)}.`
const quand = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)} à ${d.slice(11, 16)}`

type Cible = { role: "admin" } | { role: "moniteur"; moniteurId: string } | { role: "eleve"; eleveId: string }

/** Notification interne, adressée à l'administrateur ou à un moniteur / élève précis. */
async function notifier(tx: Tx, cible: Cible, titre: string, texte: string, type: "info" | "alerte" | "succes" = "info") {
  await tx.notification.create({ data: { ...cible, type, titre, texte, creeLe: versDate(MAINTENANT) } })
}

function invaliderPlanning() {
  updateTag(TAGS.lecons)
  updateTag(TAGS.notifications)
}

// --- Réservation par l'élève ---------------------------------------------------

const SchemaReservation = z.object({ eleveId: z.string().min(1), moniteurId: z.string().min(1), debut: DateLocale })

export async function reserverLecon(entree: z.infer<typeof SchemaReservation>): Promise<Resultat<{ leconId: string }>> {
  const session = await sessionAutorisee(["eleve"])
  if (!session) return REFUS
  if (entree.eleveId !== session.eleveId) return REFUS
  const a = SchemaReservation.safeParse(entree)
  if (!a.success) return { ok: false, erreur: "Demande de réservation invalide." }
  const { eleveId, moniteurId, debut } = a.data

  try {
    const lecon = await prisma.$transaction(
      async (tx) => {
        const { dureeLeconMin: duree } = await tx.parametres.findUniqueOrThrow({ where: { id: 1 } })
        await verifierHoraires(tx, debut, duree)
        const eleve = await verifierForfait(tx, eleveId, duree)
        const moniteur = await tx.moniteur.findUnique({ where: { id: moniteurId } })
        if (!moniteur) throw new ErreurMetier("Moniteur introuvable.")
        // L'élève ne réserve que sur la semaine type du moniteur.
        const plages = ((moniteur.disponibilites ?? {}) as Record<string, [number, number][]>)[String(jourSemaine(debut))] ?? []
        const h = heureNum(debut)
        if (!plages.some(([de, a]) => de <= h && h + duree / 60 <= a)) {
          throw new ErreurMetier("Le moniteur ne donne pas de leçon sur ce créneau.")
        }
        await verifierCreneau(tx, { moniteurId, vehiculeId: moniteur.vehiculeId, eleveId, debut, duree })
        const l = await tx.lecon.create({
          data: {
            id: `l-${crypto.randomUUID().slice(0, 8)}`,
            eleveId,
            moniteurId,
            vehiculeId: moniteur.vehiculeId,
            debut: versDate(debut),
            dureeMin: duree,
            reserveeLe: versDate(jour(MAINTENANT)),
          },
        })
        await notifier(tx, { role: "moniteur", moniteurId }, "Nouvelle réservation", `${nomCourt(eleve)}, ${quand(debut)}.`)
        return l
      },
      // Deux réservations simultanées du même créneau : la seconde échoue.
      { isolationLevel: "Serializable" }
    )
    invaliderPlanning()
    return { ok: true, donnees: { leconId: lecon.id } }
  } catch (e) {
    return erreur(e, "reserverLecon", "La réservation n'a pas pu être enregistrée. Réessaie dans un instant.")
  }
}

// --- Création par l'administrateur ---------------------------------------------

const SchemaCreation = z.object({
  eleveId: z.string().min(1),
  moniteurId: z.string().min(1),
  debut: DateLocale,
  dureeMin: z.number().int().min(30).max(240),
  lieuRdv: z.string().trim().min(1).max(80).default("RDV agence"),
})

export async function creerLecon(entree: z.input<typeof SchemaCreation>): Promise<Resultat<{ leconId: string }>> {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaCreation.safeParse(entree)
  if (!a.success) return { ok: false, erreur: "Informations de la leçon incomplètes." }
  const { eleveId, moniteurId, debut, dureeMin, lieuRdv } = a.data
  try {
    const lecon = await prisma.$transaction(
      async (tx) => {
        await verifierHoraires(tx, debut, dureeMin)
        const eleve = await verifierForfait(tx, eleveId, dureeMin)
        const moniteur = await tx.moniteur.findUnique({ where: { id: moniteurId } })
        if (!moniteur) throw new ErreurMetier("Moniteur introuvable.")
        await verifierCreneau(tx, { moniteurId, vehiculeId: moniteur.vehiculeId, eleveId, debut, duree: dureeMin })
        const l = await tx.lecon.create({
          data: {
            id: `l-${crypto.randomUUID().slice(0, 8)}`,
            eleveId,
            moniteurId,
            vehiculeId: moniteur.vehiculeId,
            debut: versDate(debut),
            dureeMin,
            lieuRdv,
            reserveeLe: versDate(jour(MAINTENANT)),
          },
        })
        await notifier(tx, { role: "moniteur", moniteurId }, "Nouvelle leçon planifiée", `${nomCourt(eleve)}, ${quand(debut)}.`)
        await notifier(tx, { role: "eleve", eleveId }, "Nouvelle leçon", `${quand(debut)} avec ${nomCourt(moniteur)}.`)
        return l
      },
      { isolationLevel: "Serializable" }
    )
    invaliderPlanning()
    return { ok: true, donnees: { leconId: lecon.id } }
  } catch (e) {
    return erreur(e, "creerLecon", "La leçon n'a pas pu être créée.")
  }
}

// --- Déplacement par l'administrateur --------------------------------------------

const SchemaDeplacement = z.object({ leconId: z.string().min(1), debut: DateLocale, moniteurId: z.string().min(1).optional() })

export async function deplacerLecon(entree: z.infer<typeof SchemaDeplacement>): Promise<Resultat> {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaDeplacement.safeParse(entree)
  if (!a.success) return { ok: false, erreur: "Nouveau créneau invalide." }
  const { leconId, debut } = a.data
  try {
    await prisma.$transaction(
      async (tx) => {
        const l = await tx.lecon.findUnique({ where: { id: leconId }, include: { eleve: true } })
        if (!l) throw new ErreurMetier("Leçon introuvable.")
        if (l.statut !== "planifiee") throw new ErreurMetier("Seule une leçon planifiée peut être déplacée.")
        const moniteurId = a.data.moniteurId ?? l.moniteurId
        const moniteur = await tx.moniteur.findUniqueOrThrow({ where: { id: moniteurId } })
        await verifierHoraires(tx, debut, l.dureeMin)
        await verifierCreneau(tx, {
          moniteurId,
          vehiculeId: moniteur.vehiculeId,
          eleveId: l.eleveId,
          debut,
          duree: l.dureeMin,
          sauf: l.id,
        })
        await tx.lecon.update({
          where: { id: leconId },
          data: { debut: versDate(debut), moniteurId, vehiculeId: moniteur.vehiculeId, deplacements: { increment: 1 } },
        })
        await notifier(tx, { role: "eleve", eleveId: l.eleveId }, "Leçon déplacée", `Nouveau créneau : ${quand(debut)} avec ${nomCourt(moniteur)}.`, "alerte")
      },
      { isolationLevel: "Serializable" }
    )
    invaliderPlanning()
    return { ok: true }
  } catch (e) {
    return erreur(e, "deplacerLecon", "La leçon n'a pas pu être déplacée.")
  }
}

// --- Annulation par l'élève -------------------------------------------------------

const SchemaAnnulation = z.object({ leconId: z.string().min(1), eleveId: z.string().min(1) })

export async function annulerLecon(entree: z.infer<typeof SchemaAnnulation>): Promise<Resultat<{ tardive: boolean }>> {
  const session = await sessionAutorisee(["eleve"])
  if (!session) return REFUS
  if (entree.eleveId !== session.eleveId) return REFUS
  const a = SchemaAnnulation.safeParse(entree)
  if (!a.success) return { ok: false, erreur: "Annulation invalide." }
  const { leconId, eleveId } = a.data
  try {
    const tardive = await prisma.$transaction(async (tx) => {
      const l = await tx.lecon.findUnique({ where: { id: leconId }, include: { eleve: true } })
      // Un élève ne peut annuler que ses propres leçons (§5.1).
      if (!l || l.eleveId !== eleveId) throw new ErreurMetier("Leçon introuvable.")
      if (l.statut !== "planifiee") throw new ErreurMetier("Cette leçon n'est plus annulable.")
      if (l.debut <= versDate(MAINTENANT)) throw new ErreurMetier("La leçon a déjà commencé.")
      const { delaiAnnulationHeures } = await tx.parametres.findUniqueOrThrow({ where: { id: 1 } })
      const heuresAvant = (l.debut.getTime() - versDate(MAINTENANT).getTime()) / 3_600_000
      const tard = heuresAvant < delaiAnnulationHeures
      // Hors délai : décomptée du forfait (F-32). Dans le délai : simplement annulée.
      await tx.lecon.update({ where: { id: leconId }, data: { statut: tard ? "annulation_tardive" : "annulee" } })
      // Le créneau est proposé à la liste d'attente.
      const enAttente = await tx.eleve.count({ where: { listeAttente: true, id: { not: eleveId } } })
      await tx.creneauLibere.create({
        data: { moniteurId: l.moniteurId, vehiculeId: l.vehiculeId, debut: l.debut, dureeMin: l.dureeMin, elevesNotifies: enAttente },
      })
      const texte = `${nomCourt(l.eleve)} a annulé sa leçon du ${quand(versLocaleDe(l.debut))}.`
      await notifier(tx, { role: "admin" }, `Créneau libéré${tard ? " (annulation tardive)" : ""}`, texte)
      await notifier(tx, { role: "moniteur", moniteurId: l.moniteurId }, "Créneau libéré", texte)
      return tard
    })
    invaliderPlanning()
    return { ok: true, donnees: { tardive } }
  } catch (e) {
    return erreur(e, "annulerLecon", "L'annulation n'a pas pu être enregistrée.")
  }
}

const versLocaleDe = (d: Date) => d.toISOString().slice(0, 16)

// --- Liste d'attente -------------------------------------------------------------

export async function inscrireListeAttente(eleveId: string): Promise<Resultat> {
  const session = await sessionAutorisee(["eleve"])
  if (!session) return REFUS
  if (eleveId !== session.eleveId) return REFUS
  if (!eleveId) return { ok: false, erreur: "Élève inconnu." }
  try {
    await prisma.$transaction(async (tx) => {
      const e = await tx.eleve.update({ where: { id: eleveId }, data: { listeAttente: true } })
      await notifier(tx, { role: "admin" }, "Liste d'attente", `${nomCourt(e)} souhaite être prévenu·e des créneaux libérés.`)
    })
  } catch (e) {
    return erreur(e, "inscrireListeAttente", "L'inscription n'a pas pu être enregistrée.")
  }
  updateTag(TAGS.eleves)
  updateTag(TAGS.notifications)
  return { ok: true }
}

// --- Rappel de leçon --------------------------------------------------------------

export async function envoyerRappelLecon(leconId: string): Promise<Resultat<{ local: boolean }>> {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const l = await prisma.lecon.findUnique({ where: { id: leconId }, include: { moniteur: true } })
  if (!l || l.statut !== "planifiee") return { ok: false, erreur: "Leçon introuvable ou déjà passée." }
  // SMS réel (modèle « Rappel de leçon (2 h avant) ») + notification dans l'espace de l'élève.
  const modele = await prisma.modeleMessage.findFirst({ where: { nom: "Rappel de leçon (2 h avant)" } })
  const debut = versLocaleDe(l.debut)
  const resultat = await envoyerAEleve(
    l.eleveId,
    {
      nom: "Rappel de leçon (manuel)",
      canal: "sms",
      texte: modele?.texte ?? "{prénom}, leçon le {jour} à {heure} avec {moniteur}. RDV : {lieu}.",
    },
    { heure: debut.slice(11, 16), jour: `${debut.slice(8, 10)}/${debut.slice(5, 7)}`, moniteur: nomCourt(l.moniteur), lieu: l.lieuRdv }
  )
  await prisma.notification.create({
    data: {
      role: "eleve",
      eleveId: l.eleveId,
      type: "info",
      titre: "Rappel de leçon",
      texte: `${quand(debut)} avec ${nomCourt(l.moniteur)}.`,
      creeLe: versDate(MAINTENANT),
    },
  })
  updateTag(TAGS.administratif)
  updateTag(TAGS.notifications)
  if (resultat.statut === "echec") return { ok: false, erreur: `SMS non envoyé : ${resultat.erreur}` }
  return { ok: true, donnees: { local: resultat.statut === "local" } }
}

// --- Validation par le moniteur ---------------------------------------------------

const SchemaValidation = z.object({
  leconId: z.string().min(1),
  statut: z.enum(["effectuee", "absence", "annulation_tardive"]),
  commentaire: z.string().trim().max(1000).optional(),
  /** Niveaux évalués par compétence (échelle 1 à 4, F-34) */
  niveaux: z.record(z.string(), z.number().int().min(1).max(4)).optional(),
})

export async function validerLecon(entree: z.infer<typeof SchemaValidation>): Promise<Resultat> {
  const session = await sessionAutorisee(["moniteur"])
  if (!session) return REFUS
  const a = SchemaValidation.safeParse(entree)
  if (!a.success) return { ok: false, erreur: "Validation invalide." }
  const { leconId, statut, commentaire, niveaux } = a.data

  const lecon = await prisma.lecon.findUnique({ where: { id: leconId } })
  if (!lecon) return { ok: false, erreur: "Leçon introuvable." }
  // Un moniteur ne valide que ses propres leçons.
  if (lecon.moniteurId !== session.moniteurId) return REFUS
  if (lecon.statut === "annulee") return { ok: false, erreur: "Cette leçon a été annulée." }
  if (lecon.debut > versDate(MAINTENANT)) return { ok: false, erreur: "La leçon n'a pas encore commencé." }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.lecon.update({ where: { id: leconId }, data: { statut, ...(commentaire ? { commentaire } : {}) } })
      // Les compétences ne sont évaluées que si la leçon a eu lieu.
      if (statut === "effectuee" && niveaux) {
        const connues = await tx.competence.findMany({ select: { id: true } })
        for (const { id } of connues) {
          const niveau = niveaux[id]
          if (niveau === undefined) continue
          await tx.niveauCompetence.upsert({
            where: { eleveId_competenceId: { eleveId: lecon.eleveId, competenceId: id } },
            update: { niveau },
            create: { eleveId: lecon.eleveId, competenceId: id, niveau },
          })
        }
        const tous = await tx.niveauCompetence.findMany({ where: { eleveId: lecon.eleveId } })
        if (tous.length) {
          await tx.suiviNiveau.create({
            data: {
              eleveId: lecon.eleveId,
              date: versDate(jour(MAINTENANT)),
              moyenne: tous.reduce((t, n) => t + n.niveau, 0) / tous.length,
            },
          })
        }
      }
    })
  } catch (e) {
    return erreur(e, "validerLecon", "La validation n'a pas pu être enregistrée.")
  }

  // Nouvelles évaluations : le service ML recalcule les scores (sans bloquer si absent).
  if (statut === "effectuee" && niveaux) await rafraichirScoresML()
  updateTag(TAGS.lecons)
  updateTag(TAGS.eleves)
  updateTag(TAGS.predictions)
  return { ok: true }
}

// --- Proposition à l'examen -------------------------------------------------------

export async function proposerExamen(eleveId: string): Promise<Resultat> {
  const session = await sessionAutorisee(["moniteur"])
  if (!session) return REFUS
  const e = await prisma.eleve.findUnique({ where: { id: eleveId } })
  if (!e) return { ok: false, erreur: "Élève introuvable." }
  // Seul le moniteur référent propose son élève.
  if (e.moniteurReferentId !== session.moniteurId) return REFUS
  if (e.statut !== "en_formation") return { ok: false, erreur: "Cet élève n'est plus en formation." }
  await prisma.$transaction(async (tx) => {
    await tx.eleve.update({ where: { id: eleveId }, data: { statut: "attente_examen" } })
    await notifier(tx, { role: "admin" }, "Proposé à l'examen", `${nomCourt(e)} est proposé·e par son moniteur : place d'examen à demander.`, "succes")
  })
  updateTag(TAGS.eleves)
  updateTag(TAGS.notifications)
  return { ok: true }
}

// --- Confirmation de présence par l'élève -------------------------------------------

export async function confirmerLecon(leconId: string): Promise<Resultat> {
  const session = await sessionAutorisee(["eleve"])
  if (!session) return REFUS
  const l = await prisma.lecon.findUnique({ where: { id: leconId } })
  if (!l || l.eleveId !== session.eleveId) return { ok: false, erreur: "Leçon introuvable." }
  if (l.statut !== "planifiee" || l.debut <= versDate(MAINTENANT)) return { ok: false, erreur: "Cette leçon n'est plus à venir." }
  if (!l.confirmeeLe) {
    await prisma.$transaction(async (tx) => {
      await tx.lecon.update({ where: { id: leconId }, data: { confirmeeLe: versDate(MAINTENANT) } })
      await notifier(tx, { role: "moniteur", moniteurId: l.moniteurId }, "Présence confirmée", `${session.prenom} ${session.nom.charAt(0)}. confirme sa leçon du ${quand(versLocaleDe(l.debut))}.`, "succes")
    })
    updateTag(TAGS.lecons)
    updateTag(TAGS.notifications)
  }
  return { ok: true }
}
