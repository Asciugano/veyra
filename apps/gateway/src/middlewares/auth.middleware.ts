import type { NextFunction, Request, Response } from "express"
import { verifyToken, requireRole as jwtRequireRole } from "@workspace/jwt"
import type { UserRoleType } from "@workspace/types"

const AUTH_SERVICE_URL = process.env["AUTH_SERVICE_URL"]

export async function getAuthToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const cookie = req.headers.cookie

  if (!cookie) {
    res.status(401).json({
      message: "Unauthorized",
    })
    return
  }

  if (!AUTH_SERVICE_URL) {
    res.status(503).json({
      message: "Authentication service unavailable",
    })
    return
  }

  let token: string

  try {
    const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/token`, {
      method: "GET",
      headers: {
        cookie,
      },
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) {
      res
        .status(response.status === 401 || response.status === 403 ? 401 : 503)
        .json({
          message:
            response.status === 401 || response.status === 403
              ? "Please sign-in"
              : "Authentication service unavailable",
        })

      return
    }

    const data: unknown = await response.json()

    if (typeof data !== "string" || !data.trim()) {
      res.status(401).json({
        message: "Invalid authentication token",
      })
      return
    }

    token = data
  } catch {
    res.status(503).json({
      message: "Authentication service unavailable",
    })
    return
  }

  try {
    req.auth = await verifyToken(token)
    req.authToken = token

    next()
  } catch {
    res.status(401).json({
      message: "Invalid authentication token",
    })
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
