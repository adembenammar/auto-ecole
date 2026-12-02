// Lecture de la base PostgreSQL (Prisma) et conversion vers les types de
// l'application. Chaque chargement est mis en cache par Next.js ("use cache")
// et étiqueté : les Server Actions invalident l'étiquette concernée après une
// écriture (voir lib/actions/).
import "server-only"

import { cacheTag } from "next/cache"

import { versLocale } from "@/lib/dates"
import type {
  FicheMoniteur,
  FicheVehicule,
  Envoi,
  ModeleMessage,
  Paiement,
  StatutDocument,
} from "@/lib/donnees/administratif"
import { quandRelatif, type Notification } from "@/lib/donnees/notifications"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { prisma } from "@/lib/prisma"
import { horairesParJour } from "@/lib/services/horaires"
import type {
  Competence,
  CompetenceId,
  CreneauLibere,
  DeriveDonnees,
  Eleve,
  FacteurPreparation,
  Indisponibilite,
  Lecon,
  ModeleML,
  Moniteur,
  Niveau,
  Parametres,
  Role,
  ScorePreparation,
  Utilisateur,
  Vehicule,
} from "@/lib/types"

/** Étiquettes de cache, une par domaine. */
export const TAGS = {
  referentiel: "referentiel",
  eleves: "eleves",
  lecons: "lecons",
  predictions: "predictions",
  administratif: "administratif",
  notifications: "notifications",
} as const

/** Date « AAAA-MM-JJ » */
const date = (d: Date) => versLocale(d).slice(0, 10)

// --- Référentiel -----------------------------------------------------------

export async function chargerReferentiel() {
  "use cache"
  cacheTag(TAGS.referentiel)

  const [p, utilisateurs, vehicules, moniteurs, competences, forfaits] = await Promise.all([
    prisma.parametres.findUniqueOrThrow({ where: { id: 1 } }),
    prisma.utilisateur.findMany({ orderBy: { id: "asc" } }),
    prisma.vehicule.findMany({ orderBy: { id: "asc" } }),
    prisma.moniteur.findMany({ orderBy: { id: "asc" } }),
    prisma.competence.findMany({ orderBy: { ordre: "asc" } }),
    prisma.forfait.findMany({ orderBy: { heuresIncluses: "asc" } }),
  ])

  const parametres: Parametres = {
    nomAutoEcole: p.nomAutoEcole,
    delaiAnnulationHeures: p.delaiAnnulationHeures,
    moduleMLActif: p.moduleMLActif,
    afficherEstimationEleve: p.afficherEstimationEleve,
  }

  return {
    parametres,
    horaires: { ouverture: p.heureOuverture, fermeture: p.heureFermeture, fermetureSamedi: p.heureFermetureSamedi },
    dureeLeconMin: p.dureeLeconMin,
    forfaits: forfaits.map((f) => ({ id: f.id, libelle: f.libelle, heuresIncluses: f.heuresIncluses, tarif: f.tarif })),
    horairesJours: horairesParJour(p),
    coordonnees: { telephone: p.telephone, adresse: p.adresse },
    rappels: { veille: p.rappelVeille, h2: p.rappelH2 },
    preferencesMoniteurs: Object.fromEntries(
      moniteurs.map((m) => [m.id, (m.preferences ?? {}) as Record<string, boolean>])
    ),
    utilisateurs: utilisateurs.map(
      (u): Utilisateur & { moniteurId: string | null; eleveId: string | null } => ({
        id: u.id,
        prenom: u.prenom,
        nom: u.nom,
        role: u.role,
        moniteurId: u.moniteurId,
        eleveId: u.eleveId,
      })
    ),
    vehicules: vehicules.map((v): Vehicule => ({
      id: v.id,
      modele: v.modele,
      boite: v.boite,
      immatriculation: v.immatriculation,
    })),
    fichesVehicules: vehicules.map((v): FicheVehicule => ({
      vehiculeId: v.id,
      annee: v.annee,
      kilometrage: v.kilometrage,
      prochaineRevisionKm: v.prochaineRevisionKm,
      controleTechnique: date(v.controleTechnique),
      assurance: date(v.assurance),
      heuresSemaine: v.heuresSemaine,
      etat: v.etat,
    })),
    moniteurs: moniteurs.map((m): Moniteur => ({
      id: m.id,
      prenom: m.prenom,
      nom: m.nom,
      heuresSemaine: m.heuresSemaine,
      heuresContrat: m.heuresContrat,
      vehiculeId: m.vehiculeId,
    })),
    fichesMoniteurs: moniteurs.map((m): FicheMoniteur => ({
      moniteurId: m.id,
      telephone: m.telephone,
      email: m.email,
      depuis: date(m.depuis),
      tauxReussite: m.tauxReussite,
      disponibilites: m.disponibilites as FicheMoniteur["disponibilites"],
    })),
    competences: competences.map((c): Competence => ({ id: c.id as CompetenceId, libelle: c.libelle })),
  }
}

// --- Élèves ------------------------------------------------------------------

export async function chargerEleves() {
  "use cache"
  cacheTag(TAGS.eleves)

  const lignes = await prisma.eleve.findMany({
    orderBy: { dateInscription: "asc" },
    include: {
      forfait: true,
      competences: true,
      documents: { orderBy: { id: "asc" } },
      examens: { orderBy: { date: "desc" } },
      suiviNiveaux: { orderBy: { date: "asc" } },
    },
  })

  const eleves = lignes.map((e): Eleve => ({
    id: e.id,
    prenom: e.prenom,
    nom: e.nom,
    telephone: e.telephone,
    email: e.email,
    dateNaissance: date(e.dateNaissance),
    categorie: e.categorie,
    boite: e.boite,
    dateInscription: date(e.dateInscription),
    statut: e.statut,
    forfait: { libelle: e.forfait.libelle, heuresIncluses: e.forfait.heuresIncluses, tarif: e.forfait.tarif },
    heuresAvantHistorique: e.heuresAvantHistorique,
    soldeDu: e.soldeDu,
    moniteurReferentId: e.moniteurReferentId,
    competences: Object.fromEntries(
      e.competences.map((c) => [c.competenceId, c.niveau as Niveau])
    ) as Eleve["competences"],
    documentsManquants: e.documents.filter((d) => d.statut === "manquant").map((d) => d.nom),
  }))

  const documents: Record<string, { id: string; nom: string; statut: StatutDocument; date?: string; fichier?: string }[]> =
    Object.fromEntries(
      lignes.map((e) => [
        e.id,
        e.documents.map((d) => ({
          id: d.id,
          nom: d.nom,
          statut: d.statut,
          ...(d.depotLe && { date: date(d.depotLe) }),
          ...(d.fichier && { fichier: d.fichier }),
        })),
      ])
    )

  const listeAttente = lignes.filter((e) => e.listeAttente).map((e) => e.id)

  const examens = Object.fromEntries(
    lignes.map((e) => [
      e.id,
      e.examens.map((x) => ({
        id: x.id,
        type: x.type,
        date: date(x.date),
        resultat: x.resultat,
        note: x.note,
        commentaire: x.commentaire,
      })),
    ])
  )

  const suivis = Object.fromEntries(
    lignes.map((e) => [e.id, e.suiviNiveaux.map((x) => ({ date: date(x.date), moyenne: x.moyenne }))])
  )

  return { eleves, documents, listeAttente, examens, suivis }
}

// --- Planning ------------------------------------------------------------------

export async function chargerPlanning() {
  "use cache"
  cacheTag(TAGS.lecons)

  const [lecons, indisponibilites, creneaux] = await Promise.all([
    prisma.lecon.findMany({ orderBy: [{ debut: "asc" }, { id: "asc" }] }),
    prisma.indisponibilite.findMany({ orderBy: { debut: "asc" } }),
    prisma.creneauLibere.findMany({ orderBy: { debut: "asc" } }),
  ])

  return {
    lecons: lecons.map((l): Lecon => ({
      id: l.id,
      eleveId: l.eleveId,
      moniteurId: l.moniteurId,
      vehiculeId: l.vehiculeId,
      debut: versLocale(l.debut),
      dureeMin: l.dureeMin,
      statut: l.statut,
      lieuRdv: l.lieuRdv,
      reserveeLe: date(l.reserveeLe),
      deplacements: l.deplacements,
      ...(l.commentaire && { commentaire: l.commentaire }),
      ...(l.aTravailler.length > 0 && { aTravailler: l.aTravailler }),
      ...(l.confirmeeLe && { confirmeeLe: versLocale(l.confirmeeLe) }),
    })),
    indisponibilites: indisponibilites.map((i): Indisponibilite => ({
      id: i.id,
      moniteurId: i.moniteurId,
      debut: versLocale(i.debut),
      dureeMin: i.dureeMin,
      motif: i.motif,
    })),
    creneauxLiberes: creneaux.map((c): CreneauLibere => ({
      id: c.id,
      moniteurId: c.moniteurId,
      vehiculeId: c.vehiculeId,
      debut: versLocale(c.debut),
      dureeMin: c.dureeMin,
      elevesNotifies: c.elevesNotifies,
    })),
  }
}

// --- Prédictions ---------------------------------------------------------------

export async function chargerPredictions() {
  "use cache"
  cacheTag(TAGS.predictions)

  const [preparation, modeles, utiles, nonUtiles] = await Promise.all([
    prisma.scorePreparation.findMany(),
    prisma.modeleML.findMany({ orderBy: { code: "asc" } }),
    prisma.retourPrediction.count({ where: { utile: true } }),
    prisma.retourPrediction.count({ where: { utile: false } }),
  ])

  return {
    scoresPreparation: preparation.map((s): ScorePreparation => ({
      eleveId: s.eleveId,
      score: s.score,
      heuresRestantesEstimees: s.heuresRestantesEstimees,
      facteurs: s.facteurs as FacteurPreparation[],
    })),
    modeles: modeles.map((m): ModeleML => ({
      ...m,
      code: m.code as ModeleML["code"],
      derive: m.derive as DeriveDonnees,
    })),
    retoursPredictions: { utiles, nonUtiles },
  }
}

// --- Administratif ---------------------------------------------------------------

export async function chargerAdministratif() {
  "use cache"
  cacheTag(TAGS.administratif)

  const [paiements, modelesMessages, envois] = await Promise.all([
    prisma.paiement.findMany({ orderBy: [{ date: "desc" }, { id: "asc" }] }),
    prisma.modeleMessage.findMany({ orderBy: { id: "asc" } }),
    prisma.envoi.findMany({ orderBy: { date: "desc" } }),
  ])

  return {
    paiements: paiements.map((p): Paiement => ({
      id: p.id,
      eleveId: p.eleveId,
      date: date(p.date),
      montant: p.montant,
      mode: p.mode,
      objet: p.objet,
    })),
    modelesMessages: modelesMessages.map((m): ModeleMessage => m),
    journalEnvois: envois.map((e): Envoi => ({
      id: e.id,
      date: versLocale(e.date),
      eleveId: e.eleveId,
      modele: e.modele,
      canal: e.canal,
      statut: e.statut,
    })),
  }
}

// --- Notifications -----------------------------------------------------------------

/** Notifications d'un rôle : celles adressées à tout le rôle, et celles de la personne connectée. */
export async function chargerNotifications(role: Role, eleveId: string | null, moniteurId: string | null) {
  "use cache"
  cacheTag(TAGS.notifications)

  const lignes = await prisma.notification.findMany({
    where: {
      role,
      OR: [
        { eleveId: null, moniteurId: null },
        ...(eleveId ? [{ eleveId }] : []),
        ...(moniteurId ? [{ moniteurId }] : []),
      ],
    },
    orderBy: { creeLe: "desc" },
  })
  return lignes.map(
    (n): Notification => ({
      id: n.id,
      type: n.type,
      titre: n.titre,
      texte: n.texte,
      lue: n.lue,
      quand: quandRelatif(versLocale(n.creeLe), MAINTENANT),
    })
  )
}
