import { defineConfig } from "vitest/config";

export const baseConfig = defineConfig({
  test: {
    globals: false,
    include: ["tests/**/*.test.ts"],

    exclude: ["**/node_modules/**", "**/dist/**", "**/.turbo/**"],

    clearMocks: true,
    restoreMocks: true,

    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      exclude: ["**/.config.ts", "**/tests/**", "**/generated/**"],
    },
  },
});
