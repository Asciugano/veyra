import cors from "cors"

export function getAllowedOrigins(
  env: NodeJS.ProcessEnv = process.env
): string[] {
  const origin = (
    env["CORS_ORIGINS"] ??
    (env["NODE_ENV"] === "development"
      ? "http://localhost:3000,http://localhost:3001"
      : "")
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

  return origin
}

export const corsConfig: cors.CorsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true)

    if (getAllowedOrigins().includes(origin)) return callback(null, true)

    return callback(new Error("Origin not allowed by CORS"))
  },

  credentials: true,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  exposedHeaders: ["Authorization"],

  maxAge: 86400,
}
