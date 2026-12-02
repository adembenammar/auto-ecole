-- CreateTable
CREATE TABLE "SuiviNiveau" (
    "id" TEXT NOT NULL,
    "eleveId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "moyenne" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "SuiviNiveau_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SuiviNiveau_eleveId_date_idx" ON "SuiviNiveau"("eleveId", "date");

-- AddForeignKey
ALTER TABLE "SuiviNiveau" ADD CONSTRAINT "SuiviNiveau_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "Eleve"("id") ON DELETE CASCADE ON UPDATE CASCADE;
