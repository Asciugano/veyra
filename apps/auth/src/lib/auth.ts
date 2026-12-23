import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { betterAuth } from "better-auth"
import { db } from "@workspace/db-auth"
import { userProfile } from "../../../../packages/db/auth/src/schema/user-profile.schema.ts"
import { randomUUIDv7 } from "node:crypto"
import { getInitials } from "@workspace/types"
import { jwt } from "better-auth/plugins"

export const auth = betterAuth({
  user: {
    additionalFields: {
      role: {
        type: ["USER", "ADMIN"],
        required: false,
        defaultValue: "USER",
        input: false,
      },
      imageKey: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  advanced: {
    database: {
      generateId: () => randomUUIDv7(),
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (createdUser) => {
          await db
            .insert(userProfile)
            .values({
              userId: createdUser.id,
              displayName: getInitials(createdUser.name),
            })
            .onConflictDoNothing()
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          sub: user.id,
          userRole: user["role"],
        }),
        issuer: process.env["AUTH_ISSUER"],
        audience: "veyra-services",
        expirationTime: "15min",
      },
    }),
  ],
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  // socialProviders: {
  //   github: {
  //     clientId: process.env.GITHUB_CLIENT_ID as string,
  //     clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
  //   },
  //   google: {
  //     clientId: process.env.GOOGLE_CLIENT_ID as string,
  //     clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
  //   },
  // },
  trustedOrigins: [process.env["GATEWAY_URL"]!],
})
