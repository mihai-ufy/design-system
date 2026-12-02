import { defineConfig } from "vitest/config";
import solid from "vite-plugin-solid";
export default defineConfig({
  plugins: [solid()],
  resolve: { conditions: ["browser", "development"] },
  test: {
    environment: "jsdom",
    // Run test files in VM contexts instead of isolated child workers (each file still gets a fresh jsdom): ~7x faster.
    pool: "vmThreads",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    css: false,
    server: { deps: { inline: [/solid-js/, /@solidjs/, /@kobalte/, /solid-prevent-scroll/, /solid-presence/] } },
  },
});
