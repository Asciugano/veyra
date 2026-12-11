import { mergeConfig, defineConfig } from "vitest/config"
import { baseConfig } from "./base.js"

export const backendConfig = mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      environment: "node",
      include: ["tests/**/*.test.ts"],
    },
  })
)
