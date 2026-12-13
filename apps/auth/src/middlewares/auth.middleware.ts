import type { NextFunction, Request, Response } from "express"
import { auth } from "../lib/auth.js"
import { fromNodeHeaders } from "better-auth/node"
import { UserRole } from "@workspace/types"

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    })

    if (!session) {
      res.status(401).json({
        message: "You need to sign-in",
      })

      return
    }

    req.auth = {
      userId: session.user.id,
      userRole: session.user.role ?? UserRole.USER,
    }

    next()
  } catch (err) {
    req.log.error(err)
    next(err)
  }
}
