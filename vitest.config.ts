import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    testTimeout: 15000,
    // macOS AppleDouble sidecars are not test files; without this they are collected
    // as empty suites and fail the run.
    exclude: ["**/node_modules/**", "**/dist/**", "**/._*"],
    // Server modules read config at import time; NODE_ENV=test also stops server.ts from
    // binding a port when a test imports createApp.
    env: {
      NODE_ENV: "test",
      SUPABASE_URL: "https://testproject.supabase.co",
      SUPABASE_SECRET_KEY: "sb_secret_test_key",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_key",
      APP_URL: "http://localhost:3000",
      FRONTEND_URL: "http://localhost:3000"
    },
    coverage: {
      include: ["src/lib/**", "src/middleware/**", "src/utils/**", "src/services/**"],
      reporter: ["text", "html"]
    }
  }
});
