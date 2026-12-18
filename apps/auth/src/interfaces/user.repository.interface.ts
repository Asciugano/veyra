import type {
  UpdateProfileInput,
  UserWithProfileResponse,
  UserRoleType,
  User,
  UserProfile,
} from "@workspace/types"

export interface UserRepository {
  findAll(): Promise<UserWithProfileResponse[]>
  findById(userId: string): Promise<UserWithProfileResponse | null>
  findFullById(
    userId: string
  ): Promise<{ user: User; profile: UserProfile | null } | null>
  updateRole(
    userId: string,
    role: UserRoleType
  ): Promise<UserWithProfileResponse | null>
  update(
    userId: string,
    data: UpdateProfileInput
  ): Promise<UserWithProfileResponse | null>
  delete(userId: string): Promise<boolean>
}
