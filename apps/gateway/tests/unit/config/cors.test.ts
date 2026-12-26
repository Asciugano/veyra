import { describe, expect, it } from "vitest"
import { getAllowedOrigins } from "../../../src/config/cors.ts"

describe("getAllowedOrigins", () => {
  it("uses CORS_ORIGINS when defined", () => {
    expect(
      getAllowedOrigins({
        CORS_ORIGINS: "https://client.veyra.com,https://admin.veyra.com",
        NODE_ENV: "production",
      })
    ).toEqual(["https://client.veyra.com", "https://admin.veyra.com"])
  })

  it("uses localhost in development", () => {
    expect(
      getAllowedOrigins({
        NODE_ENV: "development",
      })
    ).toEqual(["http://localhost:3000", "http://localhost:3001"])
  })

  it("retuns an empty array in production without CORS_ORIGINS", () => {
    expect(
      getAllowedOrigins({
        NODE_ENV: "production",
      })
    ).toEqual([])
  })
})
