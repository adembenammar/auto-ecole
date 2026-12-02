-- AlterTable
ALTER TABLE "Envoi" ADD COLUMN     "destinataire" TEXT,
ADD COLUMN     "erreur" TEXT;

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "eleveId" TEXT,
ADD COLUMN     "moniteurId" TEXT;

-- AlterTable
ALTER TABLE "Utilisateur" ADD COLUMN     "actif" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "derniereConnexion" TIMESTAMP(3),
ADD COLUMN     "motDePasse" TEXT;

-- CreateTable
CREATE TABLE "JetonReinitialisation" (
    "id" TEXT NOT NULL,
    "empreinte" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,
    "expireLe" TIMESTAMP(3) NOT NULL,
    "utiliseLe" TIMESTAMP(3),

    CONSTRAINT "JetonReinitialisation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "JetonReinitialisation_empreinte_key" ON "JetonReinitialisation"("empreinte");

-- AddForeignKey
ALTER TABLE "JetonReinitialisation" ADD CONSTRAINT "JetonReinitialisation_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;
