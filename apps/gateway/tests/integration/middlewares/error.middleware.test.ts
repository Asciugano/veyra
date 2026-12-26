import { describe, expect, it, vi } from "vitest"
import type { Request, Response, NextFunction } from "express"
import { ErrorHandler } from "../../../src/middlewares/error-handler.ts"

function createMocks() {
  const req = {
    log: {
      error: vi.fn(),
    },
  } as unknown as Request

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response

  const next = vi.fn() as NextFunction

  return { req, res, next }
}

describe("ErrorHandler", () => {
  it("returns the error status and message", () => {
    const { req, res, next } = createMocks()
    const error = Object.assign(new Error("Bad request"), {
      status: 400,
    })

    ErrorHandler(error, req, res, next)

    expect(req.log.error).toHaveBeenCalledWith(
      { err: error },
      "Unhandled request error"
    )

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: "Bad request",
    })
  })

  it("returns 500 when the error has no status", () => {
    const { req, res, next } = createMocks()
    const error = new Error("Internal error")

    ErrorHandler(error, req, res, next)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal error",
    })
  })

  it("returns 500 for a non-Error object without a status", () => {
    const { req, res, next } = createMocks()

    ErrorHandler({ message: "Unknown error" }, req, res, next)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal Server Error",
    })
  })

  it("uses the status of a non-Error object when available", () => {
    const { req, res, next } = createMocks()

    ErrorHandler({ status: 403 }, req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal Server Error",
    })
  })

  it("handles null errors", () => {
    const { req, res, next } = createMocks()

    ErrorHandler(null, req, res, next)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal Server Error",
    })
  })
})
