import type {
  UpdateProfileInput,
  User,
  UserProfile,
  UserRoleType,
  UserWithProfileResponse,
} from "@workspace/types"

export interface UserService {
  getAllUsers(): Promise<UserWithProfileResponse[]>
  getUserById(userId: string): Promise<UserWithProfileResponse | null>
  getFullUserById(
    userId: string
  ): Promise<{ user: User; profile: UserProfile | null } | null>
  updateUserRole(
    userId: string,
    role: UserRoleType
  ): Promise<UserWithProfileResponse | null>
  updateUser(
    userId: string,
    data: UpdateProfileInput
  ): Promise<UserWithProfileResponse | null>
  deleteUser(userId: string): Promise<boolean>
}
