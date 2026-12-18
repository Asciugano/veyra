import { inject } from "vitest"
import { loadEnvFile } from "node:process"
import { fileURLToPath } from "node:url"

// Carica le altre variabili di configurazione.
loadEnvFile(fileURLToPath(new URL("./.env.test", import.meta.url)))

// Recupera il database creato dal globalSetup.
// const databaseUrl = inject("databaseUrl")
//
// if (!databaseUrl) {
//   throw new Error("Test database URL was not provided")
// }
//
// // Sovrascrive l'eventuale DATABASE_URL del file .env.test.
// process.env["DATABASE_URL"] = databaseUrl
