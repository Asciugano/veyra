import { describe, expect, it } from "vitest"
import { getAllowedOrigins } from "../../../src/config/cors.ts"

describe("getAllowedOrigins", () => {
  it("uses GATEWAY_URL when defined", () => {
    expect(
      getAllowedOrigins({
        GATEWAY_URL: "https://gateway.veyra.com",
        NODE_ENV: "production",
      })
    ).toEqual(["https://gateway.veyra.com"])
  })

  it("uses localhost in development", () => {
    expect(
      getAllowedOrigins({
        NODE_ENV: "development",
      })
    ).toEqual(["http://localhost:8000"])
  })

  it("retuns an empty array in production without GATEWAY_URL", () => {
    expect(
      getAllowedOrigins({
        NODE_ENV: "production",
      })
    ).toEqual([])
  })
})
