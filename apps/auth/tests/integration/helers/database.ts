import { afterAll, beforeAll } from "vitest"
import { connectTestDB, disconnectTestDB } from "@workspace/tests/helpers"

import { client, db } from "@workspace/db-auth"
import { sql } from "drizzle-orm"

const testDrizzleDatabse = {
  async $connect() {
    await db.execute(sql`SELECT 1`)
  },
  async $disconnect() {
    await client.end()
  },
}

export function setupIntegrationDatabase() {
  beforeAll(async () => {
    await connectTestDB(testDrizzleDatabse)
  })

  afterAll(async () => {
    await disconnectTestDB(testDrizzleDatabse)
  })
}

export async function cleanupAuthDB() {
  await db.execute(sql`
    TRUNCATE TABLE
      "session",
      "account",
      "verification",
      "user"
    RESTART IDENTITY CASCADE
  `)
}
