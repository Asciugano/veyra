import request from "supertest"
import type { Express } from "express"

export function createTestRequest(app: Express) {
  return request(app)
}
