type DatabaseClient = {
  $connect: () => Promise<unknown>;
  $disconnect: () => Promise<unknown>;
};

export async function connectTestDB(database: DatabaseClient) {
  await database.$connect();
}

export async function disconnectTestDB(database: DatabaseClient) {
  await database.$disconnect();
}

export async function cleanTestDB(cleanup: () => Promise<void>) {
  await cleanup();
}
