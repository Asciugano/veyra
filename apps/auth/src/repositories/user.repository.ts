import { eq } from "drizzle-orm"
import type { UserRepository as Repository } from "../interfaces/user.repository.interface.ts"
import { db, user } from "@workspace/db-auth"

export const UserRepository: Repository = {
  async findById(userId) {
    const [find] = await db.select().from(user).where(eq(user.id, userId))

    return find ?? null
  },

  async findAll() {
    return await db.select().from(user)
  },

  async update(userId, data) {
    const [updated] = await db.update(user).set(data).where(eq(user.id, userId))

    return updated ?? null
  },

  async delete(userId) {
    await db.delete(user).where(eq(user.id, userId))
  },

  async updateRole(userId, role) {
    const [res] = await db
      .update(user)
      .set({ role })
      .where(eq(user.id, userId))
      .returning()

    return res ?? null
  },
}
