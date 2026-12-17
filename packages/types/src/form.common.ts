import { z } from "zod"

export const timezoneSchema = z.string().refine(
  (timezone) => {
    try {
      Intl.DateTimeFormat("en-US", { timeZone: timezone })
      return true
    } catch {
      return false
    }
  },
  { error: "Invalid timezone" }
)
