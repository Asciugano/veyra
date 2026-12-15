import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import * as schema from "./schema/index.js"

const connectionString = process.env["DATABASE_URL"]

if (!connectionString) throw new Error("DATABASE_URL is not defined")

export const client = postgres(connectionString, {
  max: 10,
})

export const db = drizzle(client, {
  schema,
})
