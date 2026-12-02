-- Un seul rôle d'administration : « gerant » et « secretaire » deviennent « admin ».
ALTER TYPE "Role" RENAME TO "Role_ancien";
CREATE TYPE "Role" AS ENUM ('admin', 'moniteur', 'eleve');

ALTER TABLE "Utilisateur" ALTER COLUMN "role" TYPE "Role"
  USING (CASE WHEN "role"::text IN ('gerant', 'secretaire') THEN 'admin' ELSE "role"::text END)::"Role";
ALTER TABLE "Notification" ALTER COLUMN "role" TYPE "Role"
  USING (CASE WHEN "role"::text IN ('gerant', 'secretaire') THEN 'admin' ELSE "role"::text END)::"Role";

DROP TYPE "Role_ancien";
