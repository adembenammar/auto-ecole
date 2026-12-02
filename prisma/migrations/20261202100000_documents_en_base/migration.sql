-- Contenu des pièces déposées enregistré en base (le disque de Vercel n'est pas conservé).
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "contenu" BYTEA,
ADD COLUMN     "typeMime" TEXT;

