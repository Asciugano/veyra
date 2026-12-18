import { eq } from "drizzle-orm"
import type { UserRepository as Repository } from "../interfaces/user.repository.interface.ts"
import { db, user, userProfile } from "@workspace/db-auth"

export const UserRepository: Repository = {
  async findById(userId) {
    const [find] = await db
      .select({
        user,
        profile: userProfile,
      })
      .from(user)
      .leftJoin(userProfile, eq(user.id, userProfile.userId))
      .where(eq(user.id, userId))

    return find ?? null
  },

  async findFullById(userId) {
    const [find] = await db
      .select({
        user,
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
        user,
        profile: userProfile,
      })
      .from(user)
      .leftJoin(userProfile, eq(user.id, userProfile.userId))
  },

  async update(userId, data) {
    const { image, displayName, bio, timezone, ...userData } = data

    const profileData = {
      ...(displayName !== undefined && { displayName }),
      ...(bio !== undefined && { bio }),
      ...(timezone !== undefined && { timezone }),
    }

    return db.transaction(async (tx) => {
      const userUpdate = {
        ...userData,
        ...(image?.url !== undefined && { image: image.url }),
        ...(image?.key !== undefined && { imageKey: image.key }),
        updatedAt: new Date(),
      }

      if (Object.keys(userUpdate).length > 0) {
        const [updatedUser] = await tx
          .update(user)
          .set(userUpdate)
          .where(eq(user.id, userId))
          .returning()

        if (!updatedUser) return null
      }

      if (Object.keys(profileData).length > 0) {
        await tx
          .insert(userProfile)
          .values({
            userId,
            ...profileData,
          })
          .onConflictDoUpdate({
            target: userProfile.userId,
            set: {
              ...profileData,
              updatedAt: new Date(),
            },
          })
      }

      const [result] = await tx
        .select({
          user,
          profile: userProfile,
        })
        .from(user)
        .leftJoin(userProfile, eq(user.id, userProfile.userId))
        .where(eq(user.id, userId))

      return result ?? null
    })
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
