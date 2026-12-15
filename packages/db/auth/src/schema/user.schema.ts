import { pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core"

export const UserRole = {
  USER: "USER",
  ADMIN: "ADMIN",
} as const

export type UserRoleType = (typeof UserRole)[keyof typeof UserRole]

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  role: text("role", {
    enum: Object.values(UserRole) as [UserRoleType, ...UserRoleType[]],
  })
    .notNull()
    .default(UserRole.USER),
  imageKey: text("image_key"),
})
