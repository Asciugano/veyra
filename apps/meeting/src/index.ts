import type { AuthContext } from "@workspace/types"
import "./server.ts"

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext
      authToken: string | null
    }
  }
}
