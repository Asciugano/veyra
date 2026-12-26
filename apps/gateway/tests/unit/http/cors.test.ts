import { describe, expect, it, vi } from "vitest"
import { createTestRequest } from "../../../../../packages/tests/src/helpers/index.js"

vi.mock("../../../src/lib/auth", () => ({
  auth: {},
}))

vi.mock("better-auth/node", () => ({
  toNodeHandler: () => vi.fn(),
}))

import { app } from "../../../src/app.js"
import { getAllowedOrigins } from "../../../src/config/cors.ts"

describe("CORS", () => {
  it("allows known origin", async () => {
    getAllowedOrigins(process.env).map(async (origin) => {
      const response = await createTestRequest(app)
        .options("/api/health")
        .set("Origin", origin)
        .set("Access-Control-Request-Method", "GET")

      expect(response.headers["access-control-allow-origin"]).toBe(origin)
    })
  })

  it("does not return CORS permission for an unknown origin", async () => {
    const response = await createTestRequest(app)
      .options("/api/health")
      .set("Origin", "https://example.com")
      .set("Access-Control-Request-Method", "GET")

    expect(response.headers["access-control-allow-origin"]).toBeUndefined()
  })
})
