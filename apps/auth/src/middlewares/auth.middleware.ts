import type { NextFunction, Request, Response } from "express"
import { auth } from "../lib/auth.js"
import { fromNodeHeaders } from "better-auth/node"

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
      userRole: session.user.role,
    }

    next()
  } catch (err) {
    // TODO: logger
    console.error(err)
    next(err)
  }
}
