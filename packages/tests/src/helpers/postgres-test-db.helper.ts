import postgres from "postgres"

type CreateTestDatabaseOptions = {
  adminUrl: string
  databaseName: string
}

export async function createPSQLTestDatabase({
  adminUrl,
  databaseName,
}: CreateTestDatabaseOptions): Promise<() => Promise<void>> {
  if (!/^veyra_test_[a-zA-Z0-9_]+$/.test(databaseName)) {
    throw new Error(`Invalid test database name: ${databaseName}`)
  }

  const client = postgres(adminUrl, { max: 1 })

  try {
    await client.unsafe(`CREATE DATABASE "${databaseName}"`)
  } finally {
    await client.end()
  }

  return async () => {
    const cleanupClient = postgres(adminUrl, { max: 1 })

    try {
      await cleanupClient.unsafe(
        `DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`
      )
    } finally {
      await cleanupClient.end()
    }
  }
}
