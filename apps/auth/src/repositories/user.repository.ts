import { eq } from "drizzle-orm"
import type { UserRepository as Repository } from "../interfaces/user.repository.interface.ts"
import { db, user, userProfile } from "@workspace/db-auth"

export const UserRepository: Repository = {
  async findById(userId) {
    const [find] = await db
      .select({
        user: user,
        profile: userProfile,
      })
      .from(user)
      .leftJoin(userProfile, eq(user.id, userProfile.userId))
      .where(eq(user.id, userId))

    return find ?? null
  },

  async findAll() {
    return await db
      .select({
        user: user,
        profile: userProfile,
      })
      .from(user)
      .leftJoin(userProfile, eq(user.id, userProfile.userId))
  },

  async update(userId, data) {
    const { image, ...userData } = data
    const [updated] = await db
      .update(user)
      .set({
        ...userData,
        ...(image?.url !== undefined && { image: image.url }),
        ...(image?.key !== undefined && { imageKey: image.key }),
      })
      .where(eq(user.id, userId))
      .returning()

    return updated ? { user: updated, profile: null } : null
  },

  async delete(userId) {
    const deleted = await db
      .delete(user)
      .where(eq(user.id, userId))
      .returning({ id: user.id })

    return deleted.length > 0
  },

  async updateRole(userId, role) {
    const [updated] = await db
      .update(user)
      .set({ role })
      .where(eq(user.id, userId))
      .returning()

    return updated ? { user: updated, profile: null } : null
  },
}
