import { defineConfig } from "vite-plus/test/config";

/** The module's evidence: each test boots a real Nuxt app from test/fixtures. Nothing retries. */
export default defineConfig({
  test: {
    environment: "node",
    hookTimeout: 120_000,
    include: ["test/**/*.test.ts"],
    retry: 0,
  },
});
