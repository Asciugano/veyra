type DatabaseLifecycle = {
  $connect: () => Promise<void>
  $disconnect: () => Promise<void>
}

export async function connectTestDB(database: DatabaseLifecycle) {
  await database.$connect()
}

export async function disconnectTestDB(database: DatabaseLifecycle) {
  await database.$disconnect()
}

export async function cleanTestDB(cleanup: () => Promise<void>) {
  await cleanup()
}
