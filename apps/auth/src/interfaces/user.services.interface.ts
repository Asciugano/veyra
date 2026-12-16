import type { User, UserRoleType, NewUser } from "@workspace/types"

export interface UserService {
  getAllUsers(): Promise<User[]>
  getUserById(userId: string): Promise<User | null>
  updateUserRole(userId: string, role: UserRoleType): Promise<User | null>
  // TODO: DTOs
  updateUser(userId: string, data: Partial<NewUser>): Promise<User | null>
  deleteUser(userId: string): Promise<void>
}
