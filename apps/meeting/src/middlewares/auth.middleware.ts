import type { NextFunction, Request, Response } from "express"
import { verifyToken, requireRole as jwtRequireRole } from "@workspace/jwt"
import type { UserRoleType } from "@workspace/types"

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
