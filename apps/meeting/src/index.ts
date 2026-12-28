import type { AuthContext, MeetingPartecipantRoleType } from "@workspace/types"
import "./server.ts"

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext
      partecipant?: {
        partecipantId: string
        partecipantRole: MeetingPartecipantRoleType
      }
    }
  }
}
