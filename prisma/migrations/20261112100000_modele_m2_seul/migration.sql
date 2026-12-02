-- Un seul modèle ML (M2, réussite à l'examen) : M1, M3 et M4 sont retirés.
-- DropForeignKey
ALTER TABLE "ScoreAbandon" DROP CONSTRAINT "ScoreAbandon_eleveId_fkey";

-- DropForeignKey
ALTER TABLE "ScoreAbsence" DROP CONSTRAINT "ScoreAbsence_leconId_fkey";

-- AlterTable
ALTER TABLE "Parametres" DROP COLUMN "rappelRisque",
DROP COLUMN "seuilRisqueEleve",
DROP COLUMN "seuilRisqueMoyen";

-- DropTable
DROP TABLE "ScoreAbandon";

-- DropTable
DROP TABLE "ScoreAbsence";


-- Fiches des modèles retirés et retours d'exemple (sans cible) ou liés au risque d'abandon
DELETE FROM "ModeleML" WHERE "code" <> 'M2';
DELETE FROM "RetourPrediction" WHERE "cible" IS NULL OR "cible" LIKE 'abandon:%';
