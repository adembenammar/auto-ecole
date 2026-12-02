-- CreateEnum
CREATE TYPE "Role" AS ENUM ('gerant', 'secretaire', 'moniteur', 'eleve');

-- CreateEnum
CREATE TYPE "Boite" AS ENUM ('manuelle', 'automatique');

-- CreateEnum
CREATE TYPE "Categorie" AS ENUM ('B', 'AAC', 'A2');

-- CreateEnum
CREATE TYPE "StatutEleve" AS ENUM ('en_formation', 'attente_examen', 'permis_obtenu', 'abandon');

-- CreateEnum
CREATE TYPE "StatutLecon" AS ENUM ('planifiee', 'effectuee', 'absence', 'annulation_tardive', 'annulee');

-- CreateEnum
CREATE TYPE "EtatVehicule" AS ENUM ('disponible', 'en_revision');

-- CreateEnum
CREATE TYPE "ModePaiement" AS ENUM ('carte', 'virement', 'especes', 'cheque');

-- CreateEnum
CREATE TYPE "StatutDocument" AS ENUM ('valide', 'a_verifier', 'manquant');

-- CreateEnum
CREATE TYPE "CanalMessage" AS ENUM ('email', 'sms', 'notification');

-- CreateEnum
CREATE TYPE "StatutEnvoi" AS ENUM ('ouvert', 'envoye', 'echec');

-- CreateEnum
CREATE TYPE "TypeNotification" AS ENUM ('alerte', 'info', 'succes');

-- CreateTable
CREATE TABLE "Parametres" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "nomAutoEcole" TEXT NOT NULL,
    "seuilRisqueMoyen" INTEGER NOT NULL,
    "seuilRisqueEleve" INTEGER NOT NULL,
    "delaiAnnulationHeures" INTEGER NOT NULL,
    "moduleMLActif" BOOLEAN NOT NULL,
    "afficherEstimationEleve" BOOLEAN NOT NULL,
    "heureOuverture" INTEGER NOT NULL,
    "heureFermeture" INTEGER NOT NULL,
    "heureFermetureSamedi" INTEGER NOT NULL,
    "dureeLeconMin" INTEGER NOT NULL DEFAULT 60,

    CONSTRAINT "Parametres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "email" TEXT,
    "moniteurId" TEXT,
    "eleveId" TEXT,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicule" (
    "id" TEXT NOT NULL,
    "modele" TEXT NOT NULL,
    "boite" "Boite" NOT NULL,
    "immatriculation" TEXT NOT NULL,
    "annee" INTEGER NOT NULL,
    "kilometrage" INTEGER NOT NULL,
    "prochaineRevisionKm" INTEGER NOT NULL,
    "controleTechnique" DATE NOT NULL,
    "assurance" DATE NOT NULL,
    "heuresSemaine" INTEGER NOT NULL,
    "etat" "EtatVehicule" NOT NULL DEFAULT 'disponible',

    CONSTRAINT "Vehicule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Moniteur" (
    "id" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "heuresSemaine" INTEGER NOT NULL,
    "heuresContrat" INTEGER NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "depuis" DATE NOT NULL,
    "tauxReussite" INTEGER NOT NULL,
    "disponibilites" JSONB NOT NULL,
    "vehiculeId" TEXT NOT NULL,

    CONSTRAINT "Moniteur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competence" (
    "id" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL,

    CONSTRAINT "Competence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Forfait" (
    "id" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "heuresIncluses" INTEGER NOT NULL,
    "tarif" INTEGER NOT NULL,

    CONSTRAINT "Forfait_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Eleve" (
    "id" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "dateNaissance" DATE NOT NULL,
    "categorie" "Categorie" NOT NULL,
    "boite" "Boite" NOT NULL,
    "dateInscription" DATE NOT NULL,
    "statut" "StatutEleve" NOT NULL DEFAULT 'en_formation',
    "heuresAvantHistorique" INTEGER NOT NULL DEFAULT 0,
    "soldeDu" INTEGER NOT NULL DEFAULT 0,
    "forfaitId" TEXT NOT NULL,
    "moniteurReferentId" TEXT NOT NULL,

    CONSTRAINT "Eleve_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NiveauCompetence" (
    "eleveId" TEXT NOT NULL,
    "competenceId" TEXT NOT NULL,
    "niveau" INTEGER NOT NULL,

    CONSTRAINT "NiveauCompetence_pkey" PRIMARY KEY ("eleveId","competenceId")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "eleveId" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "statut" "StatutDocument" NOT NULL,
    "depotLe" DATE,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lecon" (
    "id" TEXT NOT NULL,
    "debut" TIMESTAMP(0) NOT NULL,
    "dureeMin" INTEGER NOT NULL DEFAULT 60,
    "statut" "StatutLecon" NOT NULL DEFAULT 'planifiee',
    "lieuRdv" TEXT NOT NULL DEFAULT 'RDV agence',
    "reserveeLe" DATE NOT NULL,
    "deplacements" INTEGER NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "aTravailler" TEXT[],
    "eleveId" TEXT NOT NULL,
    "moniteurId" TEXT NOT NULL,
    "vehiculeId" TEXT NOT NULL,

    CONSTRAINT "Lecon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Indisponibilite" (
    "id" TEXT NOT NULL,
    "moniteurId" TEXT NOT NULL,
    "debut" TIMESTAMP(0) NOT NULL,
    "dureeMin" INTEGER NOT NULL,
    "motif" TEXT NOT NULL,

    CONSTRAINT "Indisponibilite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreneauLibere" (
    "id" TEXT NOT NULL,
    "moniteurId" TEXT NOT NULL,
    "vehiculeId" TEXT NOT NULL,
    "debut" TIMESTAMP(0) NOT NULL,
    "dureeMin" INTEGER NOT NULL,
    "elevesNotifies" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CreneauLibere_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScoreAbsence" (
    "leconId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "facteurs" TEXT[],

    CONSTRAINT "ScoreAbsence_pkey" PRIMARY KEY ("leconId")
);

-- CreateTable
CREATE TABLE "ScoreAbandon" (
    "eleveId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "facteurs" TEXT[],

    CONSTRAINT "ScoreAbandon_pkey" PRIMARY KEY ("eleveId")
);

-- CreateTable
CREATE TABLE "ScorePreparation" (
    "eleveId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "heuresRestantesEstimees" INTEGER NOT NULL,
    "facteurs" JSONB NOT NULL,

    CONSTRAINT "ScorePreparation_pkey" PRIMARY KEY ("eleveId")
);

-- CreateTable
CREATE TABLE "ModeleML" (
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "valeur" TEXT NOT NULL,
    "metrique" TEXT NOT NULL,
    "jauge" INTEGER NOT NULL,
    "couleur" TEXT NOT NULL,
    "seuil" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "entraineLe" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "derive" TEXT NOT NULL,
    "enService" BOOLEAN NOT NULL,

    CONSTRAINT "ModeleML_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "RetourPrediction" (
    "id" TEXT NOT NULL,
    "utile" BOOLEAN NOT NULL,
    "cible" TEXT,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RetourPrediction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paiement" (
    "id" TEXT NOT NULL,
    "eleveId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "montant" INTEGER NOT NULL,
    "mode" "ModePaiement" NOT NULL,
    "objet" TEXT NOT NULL,

    CONSTRAINT "Paiement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModeleMessage" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "canal" "CanalMessage" NOT NULL,
    "moment" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ModeleMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Envoi" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(0) NOT NULL,
    "eleveId" TEXT NOT NULL,
    "modele" TEXT NOT NULL,
    "canal" "CanalMessage" NOT NULL,
    "statut" "StatutEnvoi" NOT NULL,

    CONSTRAINT "Envoi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "type" "TypeNotification" NOT NULL,
    "titre" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "creeLe" TIMESTAMP(0) NOT NULL,
    "lue" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_moniteurId_key" ON "Utilisateur"("moniteurId");

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_eleveId_key" ON "Utilisateur"("eleveId");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicule_immatriculation_key" ON "Vehicule"("immatriculation");

-- CreateIndex
CREATE UNIQUE INDEX "Moniteur_email_key" ON "Moniteur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Forfait_libelle_key" ON "Forfait"("libelle");

-- CreateIndex
CREATE UNIQUE INDEX "Eleve_email_key" ON "Eleve"("email");

-- CreateIndex
CREATE INDEX "Eleve_moniteurReferentId_idx" ON "Eleve"("moniteurReferentId");

-- CreateIndex
CREATE UNIQUE INDEX "Document_eleveId_nom_key" ON "Document"("eleveId", "nom");

-- CreateIndex
CREATE INDEX "Lecon_debut_idx" ON "Lecon"("debut");

-- CreateIndex
CREATE INDEX "Lecon_eleveId_idx" ON "Lecon"("eleveId");

-- CreateIndex
CREATE INDEX "Lecon_moniteurId_debut_idx" ON "Lecon"("moniteurId", "debut");

-- CreateIndex
CREATE INDEX "Lecon_vehiculeId_debut_idx" ON "Lecon"("vehiculeId", "debut");

-- CreateIndex
CREATE INDEX "Paiement_eleveId_idx" ON "Paiement"("eleveId");

-- CreateIndex
CREATE INDEX "Notification_role_creeLe_idx" ON "Notification"("role", "creeLe");

-- AddForeignKey
ALTER TABLE "Utilisateur" ADD CONSTRAINT "Utilisateur_moniteurId_fkey" FOREIGN KEY ("moniteurId") REFERENCES "Moniteur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Utilisateur" ADD CONSTRAINT "Utilisateur_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Moniteur" ADD CONSTRAINT "Moniteur_vehiculeId_fkey" FOREIGN KEY ("vehiculeId") REFERENCES "Vehicule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Eleve" ADD CONSTRAINT "Eleve_forfaitId_fkey" FOREIGN KEY ("forfaitId") REFERENCES "Forfait"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Eleve" ADD CONSTRAINT "Eleve_moniteurReferentId_fkey" FOREIGN KEY ("moniteurReferentId") REFERENCES "Moniteur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NiveauCompetence" ADD CONSTRAINT "NiveauCompetence_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NiveauCompetence" ADD CONSTRAINT "NiveauCompetence_competenceId_fkey" FOREIGN KEY ("competenceId") REFERENCES "Competence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lecon" ADD CONSTRAINT "Lecon_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lecon" ADD CONSTRAINT "Lecon_moniteurId_fkey" FOREIGN KEY ("moniteurId") REFERENCES "Moniteur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lecon" ADD CONSTRAINT "Lecon_vehiculeId_fkey" FOREIGN KEY ("vehiculeId") REFERENCES "Vehicule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Indisponibilite" ADD CONSTRAINT "Indisponibilite_moniteurId_fkey" FOREIGN KEY ("moniteurId") REFERENCES "Moniteur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreneauLibere" ADD CONSTRAINT "CreneauLibere_moniteurId_fkey" FOREIGN KEY ("moniteurId") REFERENCES "Moniteur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreneauLibere" ADD CONSTRAINT "CreneauLibere_vehiculeId_fkey" FOREIGN KEY ("vehiculeId") REFERENCES "Vehicule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScoreAbsence" ADD CONSTRAINT "ScoreAbsence_leconId_fkey" FOREIGN KEY ("leconId") REFERENCES "Lecon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScoreAbandon" ADD CONSTRAINT "ScoreAbandon_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScorePreparation" ADD CONSTRAINT "ScorePreparation_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paiement" ADD CONSTRAINT "Paiement_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Envoi" ADD CONSTRAINT "Envoi_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
