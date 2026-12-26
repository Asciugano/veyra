import type { NextFunction, Request, Response } from "express"
import { verifyToken, requireRole as jwtRequireRole } from "@workspace/jwt"
import type { UserRoleType } from "@workspace/types"

export async function requiredAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.auth || !req.auth.authToken) {
    res.status(401).json({ message: "Please sign in" })
    return
  }

  try {
    req.auth = await verifyToken(req.auth.authToken)

    next()
  } catch {
    res.status(401).json({ message: "Invalid token" })
    return
  }
}

export function requireRole(...allowedRoles: UserRoleType[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!jwtRequireRole(req.auth, ...allowedRoles)) {
      res.status(403).json({
        message: "You don't have permission to perform this action",
      })
      return
    }

    next()
  }
}
