import type { User, UserProfile, UserRoleType } from "@workspace/db-auth"

export type {
  User,
  Account,
  Session,
  Verification,
  UserRoleType,
  UserProfile,
  NewAccount,
  NewSession,
  NewUser,
  NewUserProfile,
  NewVerification,
} from "@workspace/db-auth"

export { UserRole } from "@workspace/db-auth"

export interface AuthContext {
  userId?: string
  userRole?: UserRoleType

  authToken: string | null
}

export interface UserWithProfile {
  user: User
  profile: UserProfile | null
}

export type UserProfileResponse = Omit<UserProfile, "userId">

export type UserResponse = Omit<User, "emailVerified" | "imageKey">

export interface UserWithProfileResponse {
  user: UserResponse
  profile: UserProfileResponse | null
}
