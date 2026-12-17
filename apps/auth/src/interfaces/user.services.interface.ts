import type {
  UpdateProfileInput,
  UserRoleType,
  UserWithProfile,
} from "@workspace/types"

export interface UserService {
  getAllUsers(): Promise<UserWithProfile[]>
  getUserById(userId: string): Promise<UserWithProfile | null>
  updateUserRole(
    userId: string,
    role: UserRoleType
  ): Promise<UserWithProfile | null>
  updateUser(
    userId: string,
    data: UpdateProfileInput
  ): Promise<UserWithProfile | null>
  deleteUser(userId: string): Promise<boolean>
}
