import { beforeAll, describe, expect, it, vi } from "vitest"
import { createTestRequest } from "../../../../../packages/tests/src/helpers/index.js"
import { type Express } from "express"

vi.mock("../../../src/lib/auth", () => ({
  auth: {},
}))

vi.mock("better-auth/node", () => ({
  toNodeHandler: () => vi.fn(),
}))

import { app } from "../../../src/app.js"

describe("GET /api/health", () => {
  it("returns 200", async () => {
    const response = await createTestRequest(app).get("/api/health")

    expect(response.status).toBe(200)
  })

  it("returns the expected response", async () => {
    const response = await createTestRequest(app).get("/api/health")

    expect(response.body).toEqual({
      status: "OK",
      uptime: expect.any(Number),
      timestamp: expect.any(String),
    })
  })

  it("returns a valid timestamp", async () => {
    const response = await createTestRequest(app).get("/api/health")

    expect(Date.parse(response.body.timestamp)).not.toBeNaN()
  })
})
