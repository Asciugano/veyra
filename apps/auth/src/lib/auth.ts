import { betterAuth } from "better-auth"

// const adapter = new PrismaPg({
//   connectionString: process.env.DATABASE_URL,
// })
// export const prisma = new PrismaClient({
//   adapter,
// })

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
  // database: prismaAdapter(prisma, {
  //   provider: "postgresql",
  // }),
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
