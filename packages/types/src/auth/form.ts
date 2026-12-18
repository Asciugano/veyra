import { z } from "zod"
import { timezoneSchema } from "../form.common.ts"

export const registerSchema = z
  .object({
    email: z.email(),
    name: z
      .string()
      .min(3, "user name must be at least 3 characters")
      .max(30, "user name must be under 30 characters"),
    password: z
      .string()
      .min(6, "password must be at least 6 characters")
      .max(100, "password must be under 100 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "The two passwords are not the same",
  })

export const loginSchema = z.object({
  email: z.email("Invalid email"),
  password: z.string().min(6, ""),
})

export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(3, "user name must be at least 3 characters")
      .max(30, "user name must be under 30 characters")
      .optional(),
    image: z
      .object({ url: z.url().optional(), key: z.string().optional() })
      .optional(),
    email: z.email().optional(),
  })
  .strict()

export const updateUserProfileSchema = z
  .object({
    displayName: z
      .string()
      .min(2, "display name must be at least 3 characters")
      .max(10, "display name must be under 10 characters")
      .optional(),
    bio: z
      .string()
      .min(2, "The bio bust be at least 2 characters")
      .max(500, "The bio must be under 500 characters")
      .optional(),
    timezone: timezoneSchema.optional(),
  })
  .strict()

export const updateProfileSchema = updateUserSchema
  .extend(updateUserProfileSchema.shape)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field is required",
  })

export type UpdateUesrInput = z.infer<typeof updateUserSchema>
export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
