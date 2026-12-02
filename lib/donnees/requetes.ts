// Couche d'accès aux données. Les écrans ne lisent que ces fonctions ; elles
// s'appuient sur la base PostgreSQL via Prisma (lib/donnees/depuis-base.ts).
import "server-only"

import { ajouterJours, heureNum, jour, joursEntre, lundiDe, semaineIso } from "@/lib/dates"
import {
  chargerAdministratif,
  chargerEleves,
  chargerNotifications,
  chargerPlanning,
  chargerPredictions,
  chargerReferentiel,
} from "@/lib/donnees/depuis-base"
import { MAINTENANT } from "@/lib/donnees/referentiel"
import { chiffreAffairesParMois, reussiteParMois } from "@/lib/donnees/administratif"
import {
  absenceObjectif,
  absenceReference,
  elevesActifsParMois,
  leconsParSemaine,
  tauxAbsenceParSemaine,
  tauxOccupationParSemaine,
} from "@/lib/donnees/statistiques"
import { compteurHeures } from "@/lib/services/heures"
import { detecterConflits } from "@/lib/services/planning"
import type { Session } from "@/lib/jeton"
import type { Eleve, Lecon, Moniteur, Vehicule } from "@/lib/types"

export type LeconDetaillee = Lecon & {
  eleve: Eleve
  moniteur: Moniteur
  vehicule: Vehicule
}

function trouver<T extends { id: string }>(liste: T[], id: string): T {
  const x = liste.find((e) => e.id === id)
  if (!x) throw new Error(`Identifiant inconnu : ${id}`)
  return x
}

/** Toutes les données lues en base (chaque domaine est en cache séparément). */
async function charger() {
  const [ref, el, pl, pr, ad] = await Promise.all([
    chargerReferentiel(),
    chargerEleves(),
    chargerPlanning(),
    chargerPredictions(),
    chargerAdministratif(),
  ])
  const { eleves } = el
  const { lecons } = pl
  const { moniteurs, vehicules } = ref

  function detailler(l: Lecon): LeconDetaillee {
    return {
      ...l,
      eleve: trouver(eleves, l.eleveId),
      moniteur: trouver(moniteurs, l.moniteurId),
      vehicule: trouver(vehicules, l.vehiculeId),
    }
  }

  function detaillerAvecHeures(l: Lecon) {
    const d = detailler(l)
    return { ...d, heures: compteurHeures(d.eleve, lecons) }
  }

  return { ...ref, ...el, ...pl, ...pr, ...ad, detailler, detaillerAvecHeures }
}

const parHeure = (a: Lecon, b: Lecon) => a.debut.localeCompare(b.debut)

export function nomCourt(p: { prenom: string; nom: string }) {
  return `${p.prenom} ${p.nom.charAt(0)}.`
}

export function nomComplet(p: { prenom: string; nom: string }) {
  return `${p.prenom} ${p.nom}`
}

export function initiales(p: { prenom: string; nom: string }) {
  return `${p.prenom.charAt(0)}${p.nom.charAt(0)}`.toUpperCase()
}

export async function getContexte() {
  const { parametres } = await charger()
  return { maintenant: MAINTENANT, parametres }
}

// --- En-tête des espaces internes : recherche, fil d'Ariane, notifications ---

export async function getEntete(session: Pick<Session, "role" | "moniteurId" | "eleveId">) {
  const { role, moniteurId } = session
  const [{ eleves }, notifications] = await Promise.all([
    chargerEleves(),
    chargerNotifications(role, session.eleveId ?? null, moniteurId ?? null),
  ])
  const espace = role === "moniteur" ? "moniteur" : "admin"
  // Chaque rôle ne voit que les élèves qui le concernent (§5.1).
  const eleveIds =
    role === "eleve"
      ? new Set<string>()
      : role === "moniteur"
        ? new Set(eleves.filter((e) => e.moniteurReferentId === moniteurId).map((e) => e.id))
        : new Set(eleves.map((e) => e.id))
  const listeEleves = eleves.filter((e) => eleveIds.has(e.id))
  return {
    role,
    notifications,
    // Libellés des segments d'URL dynamiques pour le fil d'Ariane
    libelles: Object.fromEntries(listeEleves.map((e) => [e.id, nomComplet(e)])),
    eleves: listeEleves.map((e) => ({
      id: e.id,
      prenom: e.prenom,
      nom: e.nom,
      href: espace === "admin" ? `/admin/eleves/${e.id}` : null,
    })),
  }
}

export async function getMoniteurs() {
  const { moniteurs } = await charger()
  return moniteurs
}

export async function getCompetences() {
  const { competences } = await charger()
  return competences
}

// --- (admin) Tableau de bord ---------------------------------------------

/** Nombre de jours sans leçon à partir duquel un élève est proposé à la relance */
export const JOURS_INACTIVITE = 14

export async function getTableauDeBord() {
  const { eleves, lecons, moniteurs, vehicules, creneauxLiberes, detaillerAvecHeures } = await charger()
  const aujourdhui = jour(MAINTENANT)
  const duJour = lecons
    .filter((l) => jour(l.debut) === aujourdhui && l.statut === "planifiee")
    .sort(parHeure)
    .map(detaillerAvecHeures)

  // Élèves à relancer : règle simple (pas de ML) — en formation, aucune leçon
  // planifiée et plus de JOURS_INACTIVITE jours depuis la dernière leçon.
  const aRelancer = eleves
    .filter((e) => e.statut === "en_formation")
    .flatMap((e) => {
      const siennes = lecons.filter((l) => l.eleveId === e.id)
      if (siennes.some((l) => l.statut === "planifiee" && l.debut >= MAINTENANT)) return []
      const derniere = siennes
        .filter((l) => l.debut <= MAINTENANT && l.statut !== "planifiee" && l.statut !== "annulee")
        .sort(parHeure)
        .at(-1)
      const jours = joursEntre(derniere?.debut ?? e.dateInscription, MAINTENANT)
      if (jours < JOURS_INACTIVITE) return []
      return [
        {
          eleveId: e.id,
          eleve: e,
          jours,
          motifs: [
            derniere ? `Dernière leçon il y a ${jours} jours` : `Inscrit·e il y a ${jours} jours, aucune leçon`,
            "Aucune leçon planifiée",
          ],
        },
      ]
    })
    .sort((a, b) => b.jours - a.jours)

  const creneau = creneauxLiberes.find((c) => jour(c.debut) === aujourdhui)

  return {
    leconsDuJour: duJour,
    aRelancer,
    creneauLibere: creneau && {
      ...creneau,
      moniteur: trouver(moniteurs, creneau.moniteurId),
      vehicule: trouver(vehicules, creneau.vehiculeId),
    },
    // Agrégats d'exemple sur l'ensemble de l'auto-école
    indicateurs: {
      tauxOccupation: tauxOccupationParSemaine.at(-1)!,
      elevesActifs: elevesActifsParMois.at(-1)!,
      nouveauxCeMois: 6,
      tauxAbsence: tauxAbsenceParSemaine.at(-1)!.taux,
    },
    series: {
      leconsParSemaine,
      tauxAbsenceParSemaine,
      tauxOccupationParSemaine,
      elevesActifsParMois,
      absenceReference,
      absenceObjectif,
    },
  }
}

// --- (admin) Planning hebdomadaire ---------------------------------------

export async function getPlanningSemaine() {
  const { lecons, moniteurs, vehicules, horaires, indisponibilites, creneauxLiberes, detailler, eleves, dureeLeconMin } = await charger()
  const lundi = lundiDe(MAINTENANT)
  const jours = Array.from({ length: 6 }, (_, i) => ajouterJours(lundi, i))
  // Fenêtre chargée : 4 semaines avant, 8 semaines après (navigation semaine par semaine).
  const debutFenetre = ajouterJours(lundi, -28)
  const finFenetre = ajouterJours(lundi, 7 * 9)
  const dansSemaine = (d: string) => d >= debutFenetre && d < finFenetre

  const semaine = lecons.filter((l) => dansSemaine(jour(l.debut)) && l.statut !== "annulee")

  // Vue mois : nombre de leçons par jour et par moniteur sur le mois en cours
  const debutMois = `${MAINTENANT.slice(0, 7)}-01`
  const mois = Array.from({ length: 31 }, (_, i) => ajouterJours(debutMois, i))
    .filter((j) => j.slice(0, 7) === debutMois.slice(0, 7))
    .map((j) => {
      const duJour = lecons.filter((l) => jour(l.debut) === j && l.statut !== "annulee")
      return {
        jour: j,
        total: duJour.length,
        parMoniteur: Object.fromEntries(moniteurs.map((m) => [m.id, duJour.filter((l) => l.moniteurId === m.id).length])),
      }
    })

  return {
    maintenant: MAINTENANT,
    aujourdhui: jour(MAINTENANT),
    jours,
    mois,
    horaires,
    dureeLeconMin,
    eleves: eleves
      .filter((e) => e.statut === "en_formation" || e.statut === "attente_examen")
      .map((e) => ({ id: e.id, prenom: e.prenom, nom: e.nom, moniteurReferentId: e.moniteurReferentId }))
      .sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    moniteurs,
    vehicules,
    lecons: semaine.sort(parHeure).map(detailler),
    indisponibilites: indisponibilites.filter((i) => dansSemaine(jour(i.debut))),
    creneauxLiberes: creneauxLiberes.filter((c) => dansSemaine(jour(c.debut))),
    conflits: detecterConflits(semaine).map((c) => ({
      type: c.type,
      lecon: detailler(c.lecon),
      avec: detailler(c.avec),
    })),
  }
}

// --- (admin) Élèves -------------------------------------------------------

export async function getListeEleves() {
  const { eleves, lecons, moniteurs, scoresPreparation } = await charger()
  return eleves.map((e) => ({
    eleve: e,
    heures: compteurHeures(e, lecons),
    moniteur: trouver(moniteurs, e.moniteurReferentId),
    preparation: scoresPreparation.find((s) => s.eleveId === e.id),
  }))
}

export async function getFicheEleve(id: string) {
  const { eleves, lecons, competences, scoresPreparation, paiements, detailler, documents, examens, journalEnvois, moniteurs, dureeLeconMin, suivis } =
    await charger()
  const eleve = eleves.find((e) => e.id === id)
  if (!eleve) return null
  const siennes = lecons.filter((l) => l.eleveId === id).sort(parHeure)
  const passees = siennes.filter((l) => l.debut <= MAINTENANT && l.statut !== "planifiee")
  const prochaine = siennes.find((l) => l.statut === "planifiee" && l.debut >= MAINTENANT)
  // Évolution du niveau moyen (sur 4) sur les 6 dernières semaines, à partir des niveaux
  // enregistrés à chaque leçon validée (F-34) : dernière valeur connue de chaque semaine.
  const moyenneActuelle = Object.values(eleve.competences).reduce((t, n) => t + n, 0) / 5
  const historiqueNiveaux = suivis[id] ?? []
  const lundiCourant = lundiDe(MAINTENANT)
  const evolution = Array.from({ length: 6 }, (_, i) => {
    const lundi = ajouterJours(lundiCourant, (i - 5) * 7)
    const fin = ajouterJours(lundi, 7)
    const connu = historiqueNiveaux.filter((x) => x.date < fin).at(-1)
    const niveau = i === 5 ? moyenneActuelle : (connu?.moyenne ?? historiqueNiveaux[0]?.moyenne ?? moyenneActuelle)
    return { semaine: `S${semaineIso(lundi)}`, niveau: Math.round(niveau * 10) / 10 }
  })

  return {
    eleve,
    heures: compteurHeures(eleve, lecons),
    evolution,
    paiements: paiements.filter((p) => p.eleveId === id).sort((a, b) => b.date.localeCompare(a.date)),
    competences,
    historique: passees.reverse().map(detailler),
    prochaine: prochaine && detailler(prochaine),
    preparation: scoresPreparation.find((s) => s.eleveId === id),
    documents: documents[id] ?? [],
    examens: examens[id] ?? [],
    envois: journalEnvois.filter((e) => e.eleveId === id),
    moniteurs,
    dureeLeconMin,
    aujourdhui: MAINTENANT.slice(0, 10),
  }
}

/** Listes nécessaires aux boîtes de dialogue de création (élève, leçon, moniteur). */
export async function getFormulairesGestion() {
  const { eleves, moniteurs, vehicules, forfaits, dureeLeconMin } = await charger()
  return {
    eleves: eleves
      .filter((e) => e.statut === "en_formation" || e.statut === "attente_examen")
      .map((e) => ({ id: e.id, prenom: e.prenom, nom: e.nom, moniteurReferentId: e.moniteurReferentId }))
      .sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    moniteurs: moniteurs.map((m) => ({ id: m.id, prenom: m.prenom, nom: m.nom })),
    vehicules: vehicules.map((v) => ({ id: v.id, modele: v.modele, immatriculation: v.immatriculation })),
    forfaits,
    dureeLeconMin,
    aujourdhui: MAINTENANT.slice(0, 10),
  }
}

export async function getIdsEleves() {
  const { eleves } = await charger()
  return eleves.map((e) => e.id)
}

// --- (moniteur) Leçons du jour --------------------------------------------

export async function getEspaceMoniteur(moniteurId: string) {
  const { lecons, moniteurs, competences, scoresPreparation, detaillerAvecHeures } = await charger()
  const aujourdhui = jour(MAINTENANT)
  const moniteur = trouver(moniteurs, moniteurId)
  const duJour = lecons
    .filter((l) => l.moniteurId === moniteurId && jour(l.debut) === aujourdhui && l.statut !== "annulee")
    .sort(parHeure)
    .map((l) => ({
      ...detaillerAvecHeures(l),
      preparation: scoresPreparation.find((s) => s.eleveId === l.eleveId),
    }))
  // Une leçon est à valider une fois terminée et encore « planifiée ».
  const maintenant = heureNum(MAINTENANT)
  const aValider = duJour.filter(
    (l) => l.statut === "planifiee" && heureNum(l.debut) + l.dureeMin / 60 <= maintenant
  )
  // Heures de leçon par jour sur la semaine en cours (graphique)
  const lundi = lundiDe(MAINTENANT)
  const semaine = Array.from({ length: 6 }, (_, i) => {
    const j = ajouterJours(lundi, i)
    const duJourJ = lecons.filter(
      (l) => l.moniteurId === moniteurId && jour(l.debut) === j && l.statut !== "annulee"
    )
    return {
      jour: j,
      heures: duJourJ.reduce((t, l) => t + l.dureeMin / 60, 0),
      absences: duJourJ.filter((l) => l.statut === "absence" || l.statut === "annulation_tardive").length,
    }
  })
  return {
    moniteur,
    aujourdhui,
    semaine,
    lecons: duJour,
    aValiderIds: aValider.map((l) => l.id),
    prets: duJour.filter((l) => (l.preparation?.score ?? 0) >= 70).length,
    competences,
  }
}

// --- (eleve) Espace élève -------------------------------------------------

export async function getEspaceEleve(eleveId: string) {
  const { parametres, moniteurs, vehicules, lecons, listeAttente, fichesMoniteurs, indisponibilites } = await charger()
  const fiche = await getFicheEleve(eleveId)
  if (!fiche) throw new Error(`Élève inconnu : ${eleveId}`)
  const dernierCommentaire = fiche.historique.find((l) => l.statut === "effectuee" && l.commentaire)

  // Créneaux de la semaine suivante : un moniteur est libre sur une heure si elle
  // fait partie de sa semaine type, hors absence, et si ni lui, ni son véhicule,
  // ni l'élève n'ont déjà une leçon qui la chevauche (F-20 à F-23).
  const lundi = ajouterJours(lundiDe(MAINTENANT), 7)
  const jours = Array.from({ length: 5 }, (_, i) => ajouterJours(lundi, i))
  const heures = [8, 9, 10, 11, 13, 14, 15, 16, 17]
  const actives = lecons.filter((l) => l.statut !== "annulee")
  const chevauche = (debut: string, dureeMin: number, j: string, h: number) =>
    jour(debut) === j && heureNum(debut) < h + 1 && h < heureNum(debut) + dureeMin / 60
  const eleveOccupe = (j: string, h: number) =>
    actives.some((l) => l.eleveId === eleveId && chevauche(l.debut, l.dureeMin, j, h))
  const moniteurLibre = (m: (typeof moniteurs)[number], ji: number, h: number) => {
    const j = jours[ji]
    const plages = fichesMoniteurs.find((f) => f.moniteurId === m.id)?.disponibilites[ji] ?? []
    if (!plages.some(([a, b]) => a <= h && h + 1 <= b)) return false
    if (indisponibilites.some((x) => x.moniteurId === m.id && chevauche(x.debut, x.dureeMin, j, h))) return false
    return !actives.some(
      (l) => (l.moniteurId === m.id || l.vehiculeId === m.vehiculeId) && chevauche(l.debut, l.dureeMin, j, h)
    )
  }
  const disponibilites = jours.map((j, ji) => ({
    jour: j,
    creneaux: heures.map((h) => ({
      heure: `${String(h).padStart(2, "0")}:00`,
      moniteursLibres: eleveOccupe(j, h) ? [] : moniteurs.filter((m) => moniteurLibre(m, ji, h)).map((m) => m.id),
    })),
  }))

  return {
    ...fiche,
    parametres,
    moniteurs,
    vehicules,
    disponibilites,
    dernierCommentaire,
    enListeAttente: listeAttente.includes(eleveId),
  }
}

// --- (admin) Suivi des modèles --------------------------------------------

export async function getSuiviModeles() {
  const { parametres, modeles, retoursPredictions } = await charger()
  return {
    modeles,
    retours: retoursPredictions,
    parametres,
  }
}

// --- Écrans de gestion -----------------------------------------------------

export async function getMoniteursDetail() {
  const { eleves, lecons, moniteurs, vehicules, fichesMoniteurs, detailler, preferencesMoniteurs } = await charger()
  const lundi = lundiDe(MAINTENANT)
  const fin = ajouterJours(lundi, 6)
  return moniteurs.map((m) => {
    const fiche = fichesMoniteurs.find((f) => f.moniteurId === m.id)!
    const suivis = eleves.filter((e) => e.moniteurReferentId === m.id)
    const semaine = lecons.filter(
      (l) => l.moniteurId === m.id && jour(l.debut) >= lundi && jour(l.debut) < fin && l.statut !== "annulee"
    )
    const prochaine = lecons
      .filter((l) => l.moniteurId === m.id && l.statut === "planifiee" && l.debut >= MAINTENANT)
      .sort(parHeure)[0]
    return {
      moniteur: m,
      fiche,
      vehicule: trouver(vehicules, m.vehiculeId),
      eleves: suivis,
      leconsSemaine: semaine.length,
      prochaine: prochaine && detailler(prochaine),
      preferences: preferencesMoniteurs[m.id] ?? {},
    }
  })
}

export async function getVehiculesDetail() {
  const { lecons, moniteurs, vehicules, fichesVehicules } = await charger()
  return vehicules.map((v) => {
    const fiche = fichesVehicules.find((f) => f.vehiculeId === v.id)!
    const lundi = lundiDe(MAINTENANT)
    const semaine = lecons.filter(
      (l) => l.vehiculeId === v.id && jour(l.debut) >= lundi && jour(l.debut) < ajouterJours(lundi, 6) && l.statut !== "annulee"
    )
    return {
      vehicule: v,
      fiche,
      moniteur: moniteurs.find((m) => m.vehiculeId === v.id),
      joursAvantControle: joursEntre(MAINTENANT, fiche.controleTechnique),
      joursAvantAssurance: joursEntre(MAINTENANT, fiche.assurance),
      kmAvantRevision: fiche.prochaineRevisionKm - fiche.kilometrage,
      leconsSemaine: semaine.length,
    }
  })
}

export async function getPaiements() {
  const { eleves, paiements } = await charger()
  const moisCourant = MAINTENANT.slice(0, 7)
  const liste = [...paiements].sort((a, b) => b.date.localeCompare(a.date)).map((p) => ({ ...p, eleve: trouver(eleves, p.eleveId) }))
  const impayes = eleves.filter((e) => e.soldeDu > 0).sort((a, b) => b.soldeDu - a.soldeDu)
  return {
    aujourdhui: MAINTENANT.slice(0, 10),
    moisCourant: new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(
      new Date(`${moisCourant}-01T00:00:00Z`)
    ),
    eleves: eleves
      .filter((e) => e.statut !== "abandon")
      .map((e) => ({ id: e.id, prenom: e.prenom, nom: e.nom, soldeDu: e.soldeDu }))
      .sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    paiements: liste,
    impayes,
    encaisseCeMois: paiements.filter((p) => p.date.startsWith(moisCourant)).reduce((t, p) => t + p.montant, 0),
    totalImpayes: impayes.reduce((t, e) => t + e.soldeDu, 0),
    chiffreAffaires: chiffreAffairesParMois,
    repartitionModes: (["carte", "virement", "especes", "cheque"] as const).map((mode) => ({
      mode,
      total: paiements.filter((p) => p.mode === mode).reduce((t, p) => t + p.montant, 0),
    })),
  }
}

export async function getMessages() {
  const { eleves, modelesMessages, journalEnvois } = await charger()
  return {
    modeles: modelesMessages,
    journal: journalEnvois.map((e) => ({ ...e, eleve: trouver(eleves, e.eleveId) })),
    tauxOuverture: Math.round(
      (journalEnvois.filter((e) => e.statut === "ouvert").length / journalEnvois.length) * 100
    ),
  }
}

export async function getStatistiques() {
  const { moniteurs } = await charger()
  return {
    leconsParSemaine,
    tauxAbsenceParSemaine,
    absenceObjectif,
    reussite: reussiteParMois,
    chiffreAffaires: chiffreAffairesParMois,
    repartitionMoniteurs: moniteurs.map((m) => ({
      nom: nomCourt(m),
      heures: m.heuresSemaine,
    })),
  }
}

export async function getParametres() {
  const { parametres, horaires, dureeLeconMin, horairesJours, coordonnees, rappels } = await chargerReferentiel()
  return { parametres, horaires, dureeLeconMin, horairesJours, coordonnees, rappels, pauseMin: 0 }
}

// --- (moniteur) écrans secondaires ------------------------------------------

export async function getElevesMoniteur(moniteurId: string) {
  const { eleves, lecons, scoresPreparation, detailler } = await charger()
  return eleves
    .filter((e) => e.moniteurReferentId === moniteurId)
    .map((e) => {
      const prochaine = lecons
        .filter((l) => l.eleveId === e.id && l.statut === "planifiee" && l.debut >= MAINTENANT)
        .sort(parHeure)[0]
      return {
        eleve: e,
        heures: compteurHeures(e, lecons),
        preparation: scoresPreparation.find((s) => s.eleveId === e.id),
        prochaine: prochaine && detailler(prochaine),
      }
    })
}

export async function getDisponibilites(moniteurId: string) {
  const { moniteurs, horaires, fichesMoniteurs, indisponibilites } = await charger()
  return {
    moniteur: trouver(moniteurs, moniteurId),
    fiche: fichesMoniteurs.find((f) => f.moniteurId === moniteurId)!,
    indisponibilites: indisponibilites
      .filter((i) => i.moniteurId === moniteurId && i.debut.slice(0, 10) >= MAINTENANT.slice(0, 10))
      .sort((a, b) => a.debut.localeCompare(b.debut)),
    horaires,
    aujourdhui: MAINTENANT.slice(0, 10),
  }
}

// --- (eleve) écrans secondaires ---------------------------------------------

export async function getLeconsEleve(eleveId: string) {
  const { lecons, parametres, detailler } = await charger()
  const siennes = lecons.filter((l) => l.eleveId === eleveId).sort(parHeure).map(detailler)
  return {
    eleveId,
    maintenant: MAINTENANT,
    aVenir: siennes.filter((l) => l.statut === "planifiee" && l.debut >= MAINTENANT),
    passees: siennes.filter((l) => !(l.statut === "planifiee" && l.debut >= MAINTENANT)).reverse(),
    delaiAnnulationHeures: parametres.delaiAnnulationHeures,
  }
}

export async function getPaiementsEleve(eleveId: string) {
  const { eleves, lecons, paiements } = await charger()
  const eleve = trouver(eleves, eleveId)
  const siens = paiements.filter((p) => p.eleveId === eleveId).sort((a, b) => b.date.localeCompare(a.date))
  return { eleve, paiements: siens, paye: siens.reduce((t, p) => t + p.montant, 0), heures: compteurHeures(eleve, lecons) }
}

export async function getDocumentsEleve(eleveId: string) {
  const { documents } = await chargerEleves()
  return { eleveId, documents: documents[eleveId] ?? [] }
}

/** Badges d'étapes de l'élève, déduits de sa progression (affichage uniquement). */
export function badgesEleve(eleve: Eleve, heuresEffectuees: number) {
  return [
    { id: "b1", titre: "Premiers pas", detail: "1re leçon effectuée", icone: "pas" as const, obtenu: heuresEffectuees >= 1 },
    { id: "b2", titre: "10 h au compteur", detail: "10 heures de conduite", icone: "heures" as const, obtenu: heuresEffectuees >= 10 },
    { id: "b3", titre: "Pro du volant", detail: "Véhicule maîtrisé (4/4)", icone: "volant" as const, obtenu: eleve.competences.c1 >= 4 },
    { id: "b4", titre: "Roi du créneau", detail: "Manœuvres 3/4", icone: "manoeuvres" as const, obtenu: eleve.competences.c3 >= 3 },
    { id: "b5", titre: "Autonome", detail: "Conduite autonome 3/4", icone: "route" as const, obtenu: eleve.competences.c5 >= 3 },
    { id: "b6", titre: "Dossier complet", detail: "Toutes les pièces fournies", icone: "dossier" as const, obtenu: eleve.documentsManquants.length === 0 },
  ]
}
