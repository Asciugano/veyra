import { createPSQLTestDatabase } from "@workspace/tests/helpers"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import { loadEnvFile } from "node:process"
import { fileURLToPath } from "node:url"
import { randomUUID } from "node:crypto"
import type { TestProject } from "vitest/node"

export default async function globalSetup(project: TestProject) {
  const envPath = fileURLToPath(new URL("../.env.test", import.meta.url))

  loadEnvFile(envPath)

  const connectionString = process.env["DATABASE_URL"]

  if (!connectionString) {
    throw new Error("DATABASE_URL is required for test")
  }

  const baseUrl = new URL(connectionString)

  baseUrl.searchParams.delete("schema")

  const databaseName = `veyra_test_${randomUUID().replaceAll("-", "")}`

  const adminUrl = new URL(baseUrl)
  adminUrl.pathname = "/postgres"

  const testUrl = new URL(baseUrl)
  testUrl.pathname = `/${databaseName}`

  const databaseUrl = testUrl.toString()

  const cleanup = await createPSQLTestDatabase({
    adminUrl: adminUrl.toString(),
    databaseName,
  })

  try {
    const client = postgres(databaseUrl, { max: 1 })

    try {
      const db = drizzle(client)

      await migrate(db, {
        migrationsFolder: fileURLToPath(
          new URL("../../../../packages/db/auth/drizzle", import.meta.url)
        ),
      })
    } finally {
      await client.end()
    }

    project.provide("databaseUrl", databaseUrl)

    console.log(`[globalSetup] Database ready: ${databaseName}`)
  } catch (error) {
    await cleanup()
    throw error
  }

  return cleanup
}
