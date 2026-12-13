import { defineConfig } from "drizzle-kit"

const connectionString = process.env["DATABASE_URL"]

if (!connectionString) throw new Error("DATABSE_URL is not defined")

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/**/*.ts",
  out: "./drizzle",
  dbCredentials: {
    url: connectionString,
  },
  strict: true,
  verbose: true,
})
