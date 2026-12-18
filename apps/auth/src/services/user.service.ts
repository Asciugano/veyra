import type { UserService as Service } from "../interfaces/user.services.interface.ts"
import type { UserRepository as Repository } from "../interfaces/user.repository.interface.ts"
import { UserRepository } from "../repositories/user.repository.ts"

export function createUserService(repository: Repository): Service {
  return {
    async getAllUsers() {
      return await repository.findAll()
    },

    async getFullUserById(userId) {
      return await repository.findFullById(userId)
    },

    async getUserById(userId) {
      return await repository.findById(userId)
    },

    async updateUserRole(userId, role) {
      return await repository.updateRole(userId, role)
    },

    async updateUser(userId, data) {
      return await repository.update(userId, data)
    },

    async deleteUser(userId) {
      return await repository.delete(userId)
    },
  }
}

export const UserService = createUserService(UserRepository)
