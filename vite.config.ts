import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// The demo page of the package (W-28 of rbe/finanzdesk). make build writes it to dist/.
export default defineConfig({
  root: "demo",
  base: "./",
  plugins: [react()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  server: {
    host: "127.0.0.1",
    port: 5176,
  },
  test: {
    root: ".",
    environment: "jsdom",
    include: ["test/**/*.test.{ts,tsx}"],
    setupFiles: ["test/setup.ts"],
    coverage: {
      include: ["src/**"],
      reportsDirectory: "build/coverage",
      reporter: ["text", "lcov", "json"],
    },
  },
});
