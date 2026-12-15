import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core"

import { user } from "./user.schema.ts"

export const userProfile = pgTable("user_profile", {
  id: uuid("id").defaultRandom().primaryKey(),

  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),

  displayName: varchar("display_name", { length: 100 }),

  bio: varchar("bio", { length: 500 }),

  timezone: varchar("timezone", { length: 64 }).notNull().default("UTC"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date()),
})
