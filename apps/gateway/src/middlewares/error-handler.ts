import type { NextFunction, Request, Response } from "express"

export function ErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  req.log.error({ err }, "Unhandled request error")

  const status =
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof err.status === "number"
      ? err.status
      : 500

  res.status(status).json({
    message: err instanceof Error ? err.message : "Internal Server Error",
  })
}
