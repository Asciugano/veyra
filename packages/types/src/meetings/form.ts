import {
  MeetingInvitationStatus,
  MeetingPartecipantRole,
  MeetingPartecipantStatus,
  MeetingStatus,
} from "@workspace/db-meetings"
import { z } from "zod"

export const createMeetingSettingSchema = z
  .object({
    waitingRoomEnabled: z.boolean().optional().default(false),

    passwordProtection: z
      .string()
      .min(6, "password must be at least 6 characters")
      .max(100, "password must be under 100 characters")
      .nullable()
      .optional(),

    allowScreenSharing: z.boolean().optional().default(true),
    allowPartecipantAudio: z.boolean().optional().default(true),
    allowPartecipantVideo: z.boolean().optional().default(true),
  })
  .strict()

export type CreateMeetingSettingInput = z.infer<
  typeof createMeetingSettingSchema
>

export const updateMeetingSettingSchema = z
  .object({
    waitingRoomEnabled: z.boolean().optional(),

    passwordProtection: z
      .string()
      .min(6, "password must be at least 6 characters")
      .max(100, "password must be under 100 characters")
      .optional(),

    allowScreenSharing: z.boolean().optional(),
    allowPartecipantAudio: z.boolean().optional(),
    allowPartecipantVideo: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field must be provided",
  })

export type UpdateMeetingSettingInput = z.infer<
  typeof updateMeetingSettingSchema
>

export const createMeetingSchema = z
  .object({
    title: z
      .string()
      .min(3, "The title must be at least 3 characters")
      .max(255, "Title must be under 255 characters"),

    description: z
      .string()
      .max(500, "Description must be under 500 characters")
      .nullable()
      .optional(),

    hostId: z.string().min(1).optional(),

    roomName: z
      .string()
      .max(255, "Room name must be under 255 characters")
      .optional(),

    scheduledAt: z.coerce.date().optional(),

    maxParticipants: z
      .number()
      .min(2, "A meeting must accept at least 2 people")
      .default(100)
      .optional(),

    setting: createMeetingSettingSchema.optional(),
  })
  .strict()

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>

export const updateMeetingSchema = z
  .object({
    title: z
      .string()
      .min(3, "The title must be at least 3 characters")
      .max(255, "Title must be under 255 characters")
      .optional(),

    description: z
      .string()
      .max(500, "Description must be under 500 characters")
      .optional(),

    hostId: z.string().min(1).optional(),

    roomName: z
      .string()
      .max(255, "Room name must be under 255 characters")
      .optional(),

    status: z
      .enum(MeetingStatus)
      .optional()
      .default(MeetingStatus.SCHEDULED)
      .optional(),

    scheduledAt: z.coerce.date().optional(),

    maxParticipants: z
      .number()
      .min(2, "A meeting must accept at least 2 people")
      .default(100)
      .optional(),
    setting: updateMeetingSettingSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field must be provided",
  })

export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>

export const addPartecipantSchema = z
  .object({
    userId: z.string().min(1),
    role: z
      .enum(MeetingPartecipantRole)
      .optional()
      .default(MeetingPartecipantRole.PARTECIPANT),
  })
  .strict()

export type AddPartecipantInput = z.infer<typeof addPartecipantSchema>

export const updatePartecipantSchema = z
  .object({
    role: z.enum(MeetingPartecipantRole).optional(),

    status: z
      .enum(MeetingPartecipantStatus)
      .optional()
      .default(MeetingPartecipantStatus.INVITED),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field must be provided",
  })

export type UpdatePartecipantInput = z.infer<typeof updatePartecipantSchema>

export const updateInvitationSchema = z
  .object({
    status: z.enum(MeetingInvitationStatus).optional(),
    expiresAt: z.coerce
      .date()
      .refine((date) => date > new Date(), {
        error: "Expires at must be after now",
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field must be provided",
  })
  .strict()

export type UpdateInvitationInput = z.infer<typeof updateInvitationSchema>

export const getMeetingsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),

    search: z.string().trim().min(1).optional(),

    status: z.enum(MeetingStatus).optional(),

    sortBy: z
      .enum(["createdAt", "updatedAt", "startTime", "endTime", "scheduledAt"])
      .default("scheduledAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),

    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    scheduledAt: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.startDate <= data.endDate,
    {
      error: "start date must be before or equal the end date",
      path: ["endDate"],
    }
  )

export type GetMeetingsQuery = z.infer<typeof getMeetingsQuerySchema>

export const createMeetingPartecipantSchema = z
  .object({
    userId: z.string().min(1),

    role: z.enum(MeetingPartecipantRole).optional(),
    status: z.enum(MeetingPartecipantStatus).optional(),
  })
  .strict()

export type CreateMeetingPartecipantInput = z.infer<
  typeof createMeetingPartecipantSchema
>

export const createInvitationSchema = z
  .object({
    userId: z.string().min(1).optional(),
    email: z.email().optional(),
    // TODO: Aggiungere un defaul
    expiresAt: z.coerce.date().refine((date) => date > new Date(), {
      error: "Expires at must be after now",
    }),
  })
  .refine((data) => !data.email || !data.userId, {
    error: "UserId or email must be set",
  })
  .strict()

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>
