import "./server.ts"
import type { AuthContext } from "@workspace/types"

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext
      authToken: string | null
    }
  }
}
