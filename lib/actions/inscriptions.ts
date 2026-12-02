"use server"

// Création des fiches par l'administrateur : élève, moniteur, véhicule.
// Un élève ou un moniteur reçoit un compte et un e-mail d'invitation (lien valable 72 h)
// pour choisir son mot de passe : l'administrateur ne le connaît jamais.
import { updateTag } from "next/cache"
import { z } from "zod"

import { REFUS, ROLES_GESTION, sessionAutorisee } from "@/lib/auth"
import { versDate } from "@/lib/dates"
import { DOCUMENTS_REQUIS } from "@/lib/donnees/administratif"
import { TAGS } from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { creerLienMotDePasse } from "@/lib/liens-mot-de-passe"
import { envoyerEmail } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"

const Texte = (max: number) => z.string().trim().min(1, "Champ obligatoire.").max(max)
const Telephone = z.string().trim().regex(/^[0-9+ ().-]{6,20}$/, "Numéro de téléphone invalide.")
const DateJour = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.")
const Email = z.email("Adresse e-mail invalide.").transform((e) => e.trim().toLowerCase())

/** Identifiant lisible et unique : « prenom-nom », « prenom-nom-2 »… */
async function identifiant(base: string, existe: (id: string) => Promise<boolean>) {
  const racine =
    base
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "fiche"
  let id = racine
  for (let i = 2; await existe(id); i++) id = `${racine}-${i}`
  return id
}

async function emailLibre(email: string) {
  const [u, e, m] = await Promise.all([
    prisma.utilisateur.findUnique({ where: { email } }),
    prisma.eleve.findUnique({ where: { email } }),
    prisma.moniteur.findUnique({ where: { email } }),
  ])
  return !u && !e && !m
}

async function inviter(utilisateurId: string, email: string, prenom: string, espace: string) {
  const lien = await creerLienMotDePasse(utilisateurId, 72)
  return envoyerEmail(
    email,
    "Votre accès à l'espace de l'auto-école",
    `Bonjour ${prenom},\n\nVotre ${espace} est prêt. Choisissez votre mot de passe en ouvrant ce lien (valable 72 heures) :\n${lien}\n\nVous pourrez ensuite vous connecter avec votre adresse e-mail.`
  )
}

// --- Élève ------------------------------------------------------------------------

const SchemaEleve = z.object({
  prenom: Texte(60),
  nom: Texte(60),
  email: Email,
  telephone: Telephone,
  dateNaissance: DateJour,
  categorie: z.enum(["B", "AAC", "A2"]),
  boite: z.enum(["manuelle", "automatique"]),
  forfaitId: z.string().min(1, "Choisissez un forfait."),
  moniteurReferentId: z.string().min(1, "Choisissez un moniteur référent."),
})

export async function inscrireEleve(entree: z.input<typeof SchemaEleve>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaEleve.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Fiche incomplète." }
  const x = a.data
  if (x.dateNaissance > MAINTENANT.slice(0, 10)) return { ok: false as const, erreur: "Date de naissance invalide." }
  if (!(await emailLibre(x.email))) return { ok: false as const, erreur: "Cette adresse e-mail est déjà utilisée." }

  const [forfait, moniteur, competences] = await Promise.all([
    prisma.forfait.findUnique({ where: { id: x.forfaitId } }),
    prisma.moniteur.findUnique({ where: { id: x.moniteurReferentId } }),
    prisma.competence.findMany(),
  ])
  if (!forfait || !moniteur) return { ok: false as const, erreur: "Forfait ou moniteur introuvable." }

  const id = await identifiant(`${x.prenom} ${x.nom}`, async (i) => Boolean(await prisma.eleve.findUnique({ where: { id: i } })))
  const utilisateurId = `u-${id}`
  await prisma.$transaction([
    prisma.eleve.create({
      data: {
        id,
        prenom: x.prenom,
        nom: x.nom,
        email: x.email,
        telephone: x.telephone,
        dateNaissance: versDate(x.dateNaissance),
        categorie: x.categorie,
        boite: x.boite,
        dateInscription: versDate(MAINTENANT.slice(0, 10)),
        forfaitId: forfait.id,
        moniteurReferentId: moniteur.id,
        // Le forfait est dû à l'inscription ; les paiements le diminuent.
        soldeDu: forfait.tarif,
        competences: { create: competences.map((c) => ({ competenceId: c.id, niveau: 1 })) },
        documents: { create: DOCUMENTS_REQUIS.map((nom) => ({ nom, statut: "manquant" as const })) },
        suiviNiveaux: { create: { date: versDate(MAINTENANT.slice(0, 10)), moyenne: 1 } },
      },
    }),
    prisma.utilisateur.create({
      data: { id: utilisateurId, prenom: x.prenom, nom: x.nom, role: "eleve", email: x.email, eleveId: id },
    }),
    prisma.notification.create({
      data: {
        role: "moniteur",
        moniteurId: moniteur.id,
        type: "info",
        titre: "Nouvel élève",
        texte: `${x.prenom} ${x.nom.charAt(0)}. vous est confié·e (${forfait.libelle}).`,
        creeLe: versDate(MAINTENANT),
      },
    }),
  ])
  const envoi = await inviter(utilisateurId, x.email, x.prenom, "espace élève")
  updateTag(TAGS.eleves)
  updateTag(TAGS.referentiel)
  updateTag(TAGS.notifications)
  return { ok: true as const, id, local: envoi.statut === "local" }
}

// --- Moniteur -----------------------------------------------------------------------

const SchemaMoniteur = z.object({
  prenom: Texte(60),
  nom: Texte(60),
  email: Email,
  telephone: Telephone,
  vehiculeId: z.string().min(1, "Choisissez un véhicule."),
  heuresContrat: z.number().int().min(1).max(48),
})

export async function ajouterMoniteur(entree: z.input<typeof SchemaMoniteur>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaMoniteur.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Fiche incomplète." }
  const x = a.data
  if (!(await emailLibre(x.email))) return { ok: false as const, erreur: "Cette adresse e-mail est déjà utilisée." }
  if (!(await prisma.vehicule.findUnique({ where: { id: x.vehiculeId } }))) return { ok: false as const, erreur: "Véhicule introuvable." }

  const id = await identifiant(`m ${x.prenom}`, async (i) => Boolean(await prisma.moniteur.findUnique({ where: { id: i } })))
  const utilisateurId = `u-${id}`
  // Semaine type par défaut : du lundi au vendredi, 9 h–12 h et 14 h–18 h (modifiable par le moniteur)
  const disponibilites = Object.fromEntries([0, 1, 2, 3, 4].map((j) => [String(j), [[9, 12], [14, 18]]]))
  await prisma.$transaction([
    prisma.moniteur.create({
      data: {
        id,
        prenom: x.prenom,
        nom: x.nom,
        email: x.email,
        telephone: x.telephone,
        vehiculeId: x.vehiculeId,
        heuresContrat: x.heuresContrat,
        heuresSemaine: 0,
        depuis: versDate(MAINTENANT.slice(0, 10)),
        tauxReussite: 0,
        disponibilites,
      },
    }),
    prisma.utilisateur.create({
      data: { id: utilisateurId, prenom: x.prenom, nom: x.nom, role: "moniteur", email: x.email, moniteurId: id },
    }),
  ])
  const envoi = await inviter(utilisateurId, x.email, x.prenom, "espace moniteur")
  updateTag(TAGS.referentiel)
  return { ok: true as const, id, local: envoi.statut === "local" }
}

// --- Véhicule -------------------------------------------------------------------------

const SchemaVehicule = z
  .object({
    modele: Texte(60),
    immatriculation: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}-\d{3}-[A-Z]{2}$/, "Immatriculation au format AB-123-CD."),
    boite: z.enum(["manuelle", "automatique"]),
    annee: z.number().int().min(1990).max(2030),
    kilometrage: z.number().int().min(0).max(1_000_000),
    prochaineRevisionKm: z.number().int().min(0).max(1_100_000),
    controleTechnique: DateJour,
    assurance: DateJour,
  })
  .refine((v) => v.prochaineRevisionKm >= v.kilometrage, { message: "La prochaine révision doit dépasser le kilométrage actuel." })

export async function ajouterVehicule(entree: z.input<typeof SchemaVehicule>) {
  const session = await sessionAutorisee(ROLES_GESTION)
  if (!session) return REFUS
  const a = SchemaVehicule.safeParse(entree)
  if (!a.success) return { ok: false as const, erreur: a.error.issues[0]?.message ?? "Fiche incomplète." }
  const x = a.data
  if (await prisma.vehicule.findUnique({ where: { immatriculation: x.immatriculation } })) {
    return { ok: false as const, erreur: "Cette immatriculation existe déjà." }
  }
  const id = await identifiant(`v ${x.modele}`, async (i) => Boolean(await prisma.vehicule.findUnique({ where: { id: i } })))
  await prisma.vehicule.create({
    data: {
      ...x,
      id,
      controleTechnique: versDate(x.controleTechnique),
      assurance: versDate(x.assurance),
      heuresSemaine: 0,
    },
  })
  updateTag(TAGS.referentiel)
  return { ok: true as const, id }
}
