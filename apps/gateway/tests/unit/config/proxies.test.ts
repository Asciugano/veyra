import { afterEach, describe, expect, it, vi } from "vitest"

describe("Proxy configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("should throw when AUTH_SERVICE_URL is missing", async () => {
    vi.stubEnv("AUTH_SERVICE_URL", "")
    vi.resetModules()

    await expect(
      import("../../../src/config/proxies/auth.proxy.ts")
    ).rejects.toThrow("AUTH_SERVICE_URL is not configured")
  })

  it("should throw when AUTH_SERVICE_URL is missing in user proxy", async () => {
    vi.stubEnv("AUTH_SERVICE_URL", "")
    vi.resetModules()

    await expect(
      import("../../../src/config/proxies/user.proxy.ts")
    ).rejects.toThrow("AUTH_SERVICE_URL is not configured")
  })

  it("should throw when MEETING_SERVICE_URL is missing", async () => {
    vi.stubEnv("MEETING_SERVICE_URL", "")
    vi.resetModules()

    await expect(
      import("../../../src/config/proxies/meeting.proxy.ts")
    ).rejects.toThrow("MEETING_SERVICE_URL is not configured")
  })
})
