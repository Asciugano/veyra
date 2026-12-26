import type { AuthContext, UserRoleType } from "@workspace/types"

export function requireRole(
  auth?: AuthContext,
  ...allowedRoles: UserRoleType[]
): boolean {
  if (!auth || !auth.userRole) return false

  return allowedRoles.includes(auth.userRole)
}
