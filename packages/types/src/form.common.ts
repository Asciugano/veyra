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

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}
