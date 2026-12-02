-- CreateEnum
CREATE TYPE "TypeExamen" AS ENUM ('code', 'conduite');

-- CreateEnum
CREATE TYPE "ResultatExamen" AS ENUM ('a_venir', 'reussi', 'echoue');

-- CreateTable
CREATE TABLE "Examen" (
    "id" TEXT NOT NULL,
    "eleveId" TEXT NOT NULL,
    "type" "TypeExamen" NOT NULL,
    "date" DATE NOT NULL,
    "resultat" "ResultatExamen" NOT NULL DEFAULT 'a_venir',
    "note" INTEGER,
    "commentaire" TEXT,

    CONSTRAINT "Examen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Examen_eleveId_date_idx" ON "Examen"("eleveId", "date");

-- AddForeignKey
ALTER TABLE "Examen" ADD CONSTRAINT "Examen_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE CASCADE ON UPDATE CASCADE;
