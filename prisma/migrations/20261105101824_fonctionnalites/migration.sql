-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "fichier" TEXT;

-- AlterTable
ALTER TABLE "Eleve" ADD COLUMN     "listeAttente" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Moniteur" ADD COLUMN     "preferences" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "Parametres" ADD COLUMN     "adresse" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "horairesJours" JSONB,
ADD COLUMN     "rappelH2" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "rappelRisque" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "rappelVeille" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "telephone" TEXT NOT NULL DEFAULT '';
