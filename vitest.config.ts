import { defineConfig } from "vitest/config";
import solid from "vite-plugin-solid";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const iconsSrc = join(dirname(fileURLToPath(import.meta.url)), "packages/icons/src");
export default defineConfig({
  plugins: [solid()],
  resolve: {
    conditions: ["browser", "development"],
    // Components import the icons package by name; in tests that resolves to source, not the built lib.
    alias: [
      { find: /^@neaguio\/design-system-icons\/Icon$/, replacement: join(iconsSrc, "icons/Icon.tsx") },
      { find: /^@neaguio\/design-system-icons\/glyphs$/, replacement: join(iconsSrc, "icons/glyphs.ts") },
      { find: /^@neaguio\/design-system-icons\/types$/, replacement: join(iconsSrc, "icons/types.ts") },
      { find: /^@neaguio\/design-system-icons$/, replacement: join(iconsSrc, "icons/index.ts") },
    ],
  },
  test: {
    environment: "jsdom",
    // Run test files in VM contexts instead of isolated child workers (each file still gets a fresh jsdom): ~7x faster.
    pool: "vmThreads",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    css: false,
    server: { deps: { inline: [/solid-js/, /@solidjs/] } },
  },
});
