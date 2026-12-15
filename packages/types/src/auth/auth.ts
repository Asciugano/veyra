import type { UserRoleType } from "@workspace/db-auth"

export type {
  User,
  Account,
  Session,
  Verification,
  UserRoleType,
  UserProfile,
} from "@workspace/db-auth"

export { UserRole } from "@workspace/db-auth"

export interface AuthContext {
  userId?: string
  userRole?: UserRoleType
}
