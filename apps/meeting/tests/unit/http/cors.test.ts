import { describe, expect, it, vi } from "vitest"
import { createTestRequest } from "../../../../../packages/tests/src/helpers/index.js"

vi.mock("../../../src/lib/auth", () => ({
  auth: {},
}))

vi.mock("better-auth/node", () => ({
  toNodeHandler: () => vi.fn(),
}))

import { app } from "../../../src/app.js"

describe("CORS", () => {
  it("allows the gateway origin", async () => {
    const response = await createTestRequest(app)
      .options("/api/health")
      .set("Origin", process.env["GATEWAY_URL"]!)
      .set("Access-Control-Request-Method", "GET")

    expect(response.headers["access-control-allow-origin"]).toBe(
      process.env["GATEWAY_URL"]!
    )
  })

  it("does not return CORS permission for an unknown origin", async () => {
    const response = await createTestRequest(app)
      .options("/api/health")
      .set("Origin", "https://example.com")
      .set("Access-Control-Request-Method", "GET")

    expect(response.headers["access-control-allow-origin"]).toBeUndefined()
  })
})
