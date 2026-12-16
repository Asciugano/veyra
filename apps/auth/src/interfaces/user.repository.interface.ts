import type { NewUser, User, UserRoleType } from "@workspace/types"

export interface UserRepository {
  findAll(): Promise<User[]>
  findById(userId: string): Promise<User | null>
  updateRole(userId: string, role: UserRoleType): Promise<User | null>
  // TODO: DTOs
  update(userId: string, data: Partial<NewUser>): Promise<User | null>
  delete(userId: string): Promise<void>
}
