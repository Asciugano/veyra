export function getAllowedOrigins(
  env: NodeJS.ProcessEnv = process.env
): string[] {
  const origin =
    env["GATEWAY_URL"] ??
    (env["NODE_ENV"] === "development" ? "http://localhost:8000" : "")

  return [origin].filter(Boolean)
}
