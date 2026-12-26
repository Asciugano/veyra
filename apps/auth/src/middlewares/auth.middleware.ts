import { UserRole, type UserRoleType } from "@workspace/types"
import { fromNodeHeaders } from "better-auth/node"
import type { NextFunction, Request, Response } from "express"
import { auth } from "../lib/auth.js"
import { requireRole as jwtRequireRole } from "@workspace/jwt"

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
      authToken: session.session.token,
    }

    next()
  } catch (err) {
    req.log.error(err)
    next(err)
  }
}

export function requireRole(...allowedRoles: UserRoleType[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!jwtRequireRole(req.auth, ...allowedRoles)) {
      res.status(403).json({
        message: "You dont' have the permissions for this",
      })

      return
    }

    next()
  }
}
