import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "../../../src/app.ts"

describe("GET /api/health", () => {
  it("should return 200 and health information", async () => {
    const response = await request(app).get("/api/health")

    expect(response.status).toBe(200)
    expect(response.body.status).toBe("OK")
    expect(response.body.uptime).toEqual(expect.any(Number))
    expect(response.body.timestamp).toBeDefined()

    expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false)
  })
})
