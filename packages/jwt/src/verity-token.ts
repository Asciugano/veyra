import { type AuthContext, type UserRoleType, UserRole } from "@workspace/types"
import { createRemoteJWKSet, jwtVerify } from "jose"

const AUTH_ISSUER = process.env["AUTH_ISSUER"]
const AUTH_AUDIENCE = process.env["AUTH_AUDIENCE"]
const AUTH_JWKS_URL = process.env["AUTH_JWKS_URL"]

if (!AUTH_ISSUER || !AUTH_AUDIENCE || !AUTH_JWKS_URL) {
  throw new Error("Missing JWT env variables")
}

const JWKS = createRemoteJWKSet(new URL(AUTH_JWKS_URL))

const ALLOWED_ROLES = Object.values(UserRole) as UserRoleType[]

export async function verifyToken(token: string): Promise<AuthContext> {
  const { payload } = await jwtVerify(token, JWKS, {
    algorithms: ["EdDSA"],
    issuer: AUTH_ISSUER!,
    audience: AUTH_AUDIENCE!,
  })

  if (
    typeof payload.sub !== "string" ||
    typeof payload["userRole"] !== "string" ||
    !ALLOWED_ROLES.includes(payload["userRole"] as UserRoleType)
  )
    throw new Error("Invalid authentication token")

  return {
    userId: payload.sub,
    userRole: payload["userRole"] as UserRoleType,
    authToken: token,
  }
}
