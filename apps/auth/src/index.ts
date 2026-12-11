import "./server"

declare global {
  namespace Express {
    interface Request {
      auth?: {
        // TODO: AuthContext in type
        userId?: string | null
        userRole?: string | null | undefined
      }
    }
  }
}
