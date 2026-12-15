import type { InferInsertModel, InferSelectModel } from "drizzle-orm"
import { user } from "./user.schema.js"
import type { session } from "./session.schema.js"
import type { account } from "./account.schema.js"
import type { verification } from "./verification.schema.js"
import type { userProfile } from "./user-profile.schema.ts"

export type User = InferSelectModel<typeof user>
export type NewUser = InferInsertModel<typeof user>

export type Session = InferSelectModel<typeof session>
export type NewSession = InferInsertModel<typeof session>

export type Account = InferSelectModel<typeof account>
export type NewAccount = InferInsertModel<typeof account>

export type Verification = InferSelectModel<typeof verification>
export type NewVerification = InferInsertModel<typeof verification>

export type UserProfile = InferSelectModel<typeof userProfile>
export type NewUserProfile = InferInsertModel<typeof userProfile>
