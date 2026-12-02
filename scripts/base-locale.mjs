// Lance un vrai serveur PostgreSQL local (sans Docker ni droits administrateur).
// Les données sont gardées dans .postgres/ ; Ctrl+C pour arrêter.
// Utilisation : npm run db:local
import { existsSync } from "node:fs"
import EmbeddedPostgres from "embedded-postgres"

const dossier = "./.postgres"
const pg = new EmbeddedPostgres({
  databaseDir: dossier,
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: true,
  // UTF-8 obligatoire : sinon Windows crée la base en WIN1252 (accents, ≥…)
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
})

if (!existsSync(dossier)) await pg.initialise()
await pg.start()
try {
  await pg.createDatabase("auto_ecole")
} catch {
  // la base existe déjà
}
console.log("PostgreSQL prêt : postgres://postgres:postgres@localhost:5433/auto_ecole")

const arreter = async () => {
  await pg.stop()
  process.exit(0)
}
process.on("SIGINT", arreter)
process.on("SIGTERM", arreter)
