import { describe, expect, it, vi } from "vitest"
import { getAllowedOrigins, corsConfig } from "../../../src/config/cors.ts"

describe("getAllowedOrigins", () => {
  it("should return configured origins", () => {
    expect(
      getAllowedOrigins({
        CORS_ORIGINS: "http://localhost:3000, http://localhost:4000",
      })
    ).toEqual(["http://localhost:3000", "http://localhost:4000"])
  })

  it("should return development defaults", () => {
    expect(getAllowedOrigins({ NODE_ENV: "development" })).toEqual([
      "http://localhost:3000",
      "http://localhost:3001",
    ])
  })

  it("should return an empty array in production without origins", () => {
    expect(getAllowedOrigins({ NODE_ENV: "production" })).toEqual([])
  })

  it("should remove empty origins", () => {
    expect(
      getAllowedOrigins({
        CORS_ORIGINS: "http://localhost:3000,, ",
      })
    ).toEqual(["http://localhost:3000"])
  })
})

describe("corsConfig", () => {
  const originCallback = corsConfig.origin as (
    origin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void
  ) => void

  it("should allow requests without origin", () => {
    const callback = vi.fn()

    originCallback(undefined, callback)

    expect(callback).toHaveBeenCalledWith(null, true)
  })

  it("should allow configured origins", () => {
    const callback = vi.fn()

    originCallback("http://localhost:3000", callback)

    expect(callback).toHaveBeenCalledWith(null, true)
  })

  it("should reject unknown origins", () => {
    const callback = vi.fn()

    originCallback("http://malicious.example", callback)

    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Origin not allowed by CORS",
      })
    )
  })

  it("should enable credentials", () => {
    expect(corsConfig.credentials).toBe(true)
  })

  it("should expose the expected methods", () => {
    expect(corsConfig.methods).toEqual([
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ])
  })
})
