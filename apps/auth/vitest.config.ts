import { backendConfig } from "@workspace/tests/config/backend"
import { defineConfig, mergeConfig } from "vitest/config"

export default mergeConfig(
  backendConfig,
  defineConfig({
    test: {
      include: ["tests/**/*.test.ts"],
      setupFiles: ["./tests/setup.ts"],
      globalSetup: ["./tests/setup/global-setup.ts"],
      testTimeout: 15_000,
      hookTimeout: 15_000,
    },
  })
)
