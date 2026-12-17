import type {
  UpdateProfileInput,
  UserWithProfile,
  UserRoleType,
} from "@workspace/types"

export interface UserRepository {
  findAll(): Promise<UserWithProfile[]>
  findById(userId: string): Promise<UserWithProfile | null>
  updateRole(
    userId: string,
    role: UserRoleType
  ): Promise<UserWithProfile | null>
  update(
    userId: string,
    data: UpdateProfileInput
  ): Promise<UserWithProfile | null>
  delete(userId: string): Promise<boolean>
}
