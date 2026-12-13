import { mergeConfig, defineConfig } from "vitest/config"
import { baseConfig } from "./base.ts"

export const frontendConfig = mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
      setupFiles: ["./tests/setup.ts"],
    },
  })
)
