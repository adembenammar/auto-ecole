// Remplit la base avec les données d'exemple des maquettes.
// Lancement : npx prisma db seed   (ou npm run db:seed)
import "dotenv/config"

import { readFileSync } from "node:fs"

import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "../lib/generated/prisma/client"
import { hacherMotDePasse } from "../lib/mots-de-passe"
import {
  DOCUMENTS_REQUIS,
  documentsEleve,
  fichesMoniteurs,
  fichesVehicules,
  journalEnvois,
  modelesMessages,
  paiements,
} from "../lib/donnees/administratif"
import { eleves } from "../lib/donnees/eleves"
import { creneauxLiberes, horaires, indisponibilites, lecons } from "../lib/donnees/lecons"
import { NOTIFICATIONS_EXEMPLE } from "../lib/donnees/notifications"
import { modeles, scoresPreparation } from "../lib/donnees/predictions"
import { competences, moniteurs, parametres, utilisateurs, vehicules } from "../lib/donnees/referentiel"

/** Mot de passe des comptes de démonstration (données d'exemple uniquement). */
const MOT_DE_PASSE_DEMO = "AutoEcole2026"

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) })

/** « 2026-10-16T09:00 » ou « 2026-10-16 » → Date UTC portant la même heure */
const d = (locale: string) => new Date(`${locale.length === 10 ? `${locale}T00:00` : locale}:00Z`)

async function main() {
  // On repart d'une base vide, dans l'ordre inverse des dépendances.
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.jetonReinitialisation.deleteMany(),
    prisma.envoi.deleteMany(),
    prisma.modeleMessage.deleteMany(),
    prisma.paiement.deleteMany(),
    prisma.retourPrediction.deleteMany(),
    prisma.modeleML.deleteMany(),
    prisma.scorePreparation.deleteMany(),
    prisma.creneauLibere.deleteMany(),
    prisma.indisponibilite.deleteMany(),
    prisma.lecon.deleteMany(),
    prisma.document.deleteMany(),
    prisma.niveauCompetence.deleteMany(),
    prisma.suiviNiveau.deleteMany(),
    prisma.utilisateur.deleteMany(),
    prisma.eleve.deleteMany(),
    prisma.forfait.deleteMany(),
    prisma.competence.deleteMany(),
    prisma.moniteur.deleteMany(),
    prisma.vehicule.deleteMany(),
    prisma.parametres.deleteMany(),
  ])

  await prisma.parametres.create({
    data: {
      id: 1,
      nomAutoEcole: parametres.nomAutoEcole,
      delaiAnnulationHeures: parametres.delaiAnnulationHeures,
      moduleMLActif: parametres.moduleMLActif,
      afficherEstimationEleve: parametres.afficherEstimationEleve,
      heureOuverture: horaires.ouverture,
      heureFermeture: horaires.fermeture,
      heureFermetureSamedi: horaires.fermetureSamedi,
      dureeLeconMin: 60,
    },
  })

  await prisma.vehicule.createMany({
    data: vehicules.map((v) => {
      const f = fichesVehicules.find((x) => x.vehiculeId === v.id)!
      return {
        ...v,
        annee: f.annee,
        kilometrage: f.kilometrage,
        prochaineRevisionKm: f.prochaineRevisionKm,
        controleTechnique: d(f.controleTechnique),
        assurance: d(f.assurance),
        heuresSemaine: f.heuresSemaine,
        etat: f.etat,
      }
    }),
  })

  await prisma.moniteur.createMany({
    data: moniteurs.map((m) => {
      const f = fichesMoniteurs.find((x) => x.moniteurId === m.id)!
      return {
        ...m,
        telephone: f.telephone,
        email: f.email,
        depuis: d(f.depuis),
        tauxReussite: f.tauxReussite,
        disponibilites: f.disponibilites,
      }
    }),
  })

  await prisma.competence.createMany({ data: competences.map((c, i) => ({ ...c, ordre: i + 1 })) })

  const forfaits = [...new Map(eleves.map((e) => [e.forfait.libelle, e.forfait])).values()]
  const idForfait = (libelle: string) => `f-${forfaits.findIndex((f) => f.libelle === libelle) + 1}`
  await prisma.forfait.createMany({
    data: forfaits.map((f) => ({ id: idForfait(f.libelle), ...f })),
  })

  for (const e of eleves) {
    // Documents : liste détaillée pour l'élève d'exemple, sinon déduite des pièces manquantes.
    const documents =
      e.id === "yanis-haddad"
        ? documentsEleve.map((x) => ({ nom: x.nom, statut: x.statut, depotLe: x.date ? d(x.date) : null }))
        : DOCUMENTS_REQUIS.map((nom) => ({
            nom,
            statut: e.documentsManquants.includes(nom) ? ("manquant" as const) : ("valide" as const),
            depotLe: e.documentsManquants.includes(nom) ? null : d(e.dateInscription),
          }))
    await prisma.eleve.create({
      data: {
        id: e.id,
        prenom: e.prenom,
        nom: e.nom,
        telephone: e.telephone,
        email: e.email,
        dateNaissance: d(e.dateNaissance),
        categorie: e.categorie,
        boite: e.boite,
        dateInscription: d(e.dateInscription),
        statut: e.statut,
        heuresAvantHistorique: e.heuresAvantHistorique,
        soldeDu: e.soldeDu,
        forfaitId: idForfait(e.forfait.libelle),
        moniteurReferentId: e.moniteurReferentId,
        competences: {
          create: Object.entries(e.competences).map(([competenceId, niveau]) => ({ competenceId, niveau })),
        },
        documents: { create: documents },
        // Historique d'exemple : progression régulière sur 6 semaines jusqu'au niveau actuel
        suiviNiveaux: {
          create: Array.from({ length: 6 }, (_, i) => {
            const moyenne = Object.values(e.competences).reduce((t, n) => t + n, 0) / 5
            const depart = Math.max(1, moyenne - 1.3)
            const jourX = new Date(d("2026-09-07").getTime() + i * 7 * 86_400_000)
            return { date: jourX, moyenne: Math.round((depart + ((moyenne - depart) * i) / 5) * 10) / 10 }
          }),
        },
      },
    })
  }

  // Comptes : un administrateur, un compte par moniteur et par élève.
  // Mot de passe de démonstration commun (variable SEED_MOT_DE_PASSE, sinon celui ci-dessous).
  const motDePasse = await hacherMotDePasse(process.env.SEED_MOT_DE_PASSE ?? MOT_DE_PASSE_DEMO)
  const admin = utilisateurs.find((u) => u.role === "admin")!
  await prisma.utilisateur.createMany({
    data: [
      { ...admin, email: "admin@auto-ecole.fr", motDePasse },
      ...moniteurs.map((m) => ({
        id: `u-${m.id}`,
        prenom: m.prenom,
        nom: m.nom,
        role: "moniteur" as const,
        email: fichesMoniteurs.find((f) => f.moniteurId === m.id)!.email,
        moniteurId: m.id,
        motDePasse,
      })),
      ...eleves.map((e) => ({
        id: `u-${e.id}`,
        prenom: e.prenom,
        nom: e.nom,
        role: "eleve" as const,
        email: e.email,
        eleveId: e.id,
        motDePasse,
      })),
    ],
  })

  await prisma.lecon.createMany({
    data: lecons.map((l) => ({
      ...l,
      debut: d(l.debut),
      reserveeLe: d(l.reserveeLe),
      aTravailler: l.aTravailler ?? [],
    })),
  })
  await prisma.indisponibilite.createMany({
    data: indisponibilites.map((i) => ({ ...i, debut: d(i.debut) })),
  })
  await prisma.creneauLibere.createMany({
    data: creneauxLiberes.map((c) => ({ ...c, debut: d(c.debut) })),
  })

  await prisma.scorePreparation.createMany({ data: scoresPreparation })
  // M2 est le seul modèle de l'application (notebook m1/) : sa fiche vient du
  // fichier produit par le notebook.
  const fiche = JSON.parse(readFileSync("m1/modeles/m2_reussite_examen_v1.0.0.json", "utf-8")) as {
    algorithme: string
    version: string
    entraine_le: string
    metriques_test: Record<string, number>
    en_service: boolean
  }
  const auc = fiche.metriques_test["AUC-ROC"]
  const fr = (n: number, d = 2) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d })
  const mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
  const [, mm, jj] = fiche.entraine_le.split("-").map(Number)
  await prisma.modeleML.createMany({
    data: modeles.map((m) =>
      m.code === "M2"
        ? {
            ...m,
            nom: "Réussite à l’examen",
            valeur: fr(auc),
            jauge: Math.round(auc * 100),
            version: fiche.version,
            entraineLe: `${jj === 1 ? "1er" : jj} ${mois[mm - 1]}`,
            detail: `${fiche.algorithme} · exactitude ${Math.round(fiche.metriques_test["Exactitude"] * 100)} % · Brier ${fr(fiche.metriques_test["Brier (calibration, plus bas = mieux)"], 3)}`,
            enService: fiche.en_service,
          }
        : m
    ),
  })

  await prisma.paiement.createMany({ data: paiements.map((p) => ({ ...p, date: d(p.date) })) })
  await prisma.modeleMessage.createMany({ data: modelesMessages })
  await prisma.envoi.createMany({ data: journalEnvois.map((e) => ({ ...e, date: d(e.date) })) })
  await prisma.notification.createMany({
    data: NOTIFICATIONS_EXEMPLE.map((n) => ({
      ...n,
      creeLe: d(n.creeLe),
      eleveId: n.role === "eleve" ? "yanis-haddad" : null,
      moniteurId: n.role === "moniteur" ? "m-karim" : null,
    })),
  })

  const total = await prisma.lecon.count()
  console.log(`Base remplie : ${eleves.length} élèves, ${total} leçons, ${paiements.length} paiements.`)
  console.log(`Comptes : ${eleves.length + moniteurs.length + 1} (mot de passe de démonstration dans prisma/seed.ts).`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
