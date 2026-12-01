import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Component CSS must use semantic tokens (--ds-surface, --ds-text, ...) which flip in
// dark mode. Palette primitives (--ds-gray-*, --ds-indigo-*, ...) do not.
describe("component CSS uses theme-aware tokens", () => {
  const dir = "src/components";
  for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".css"))) {
    it(f, () => {
      const css = readFileSync(join(dir, f), "utf8");
      expect(css.match(/var\(--ds-(gray|indigo|red|green|amber)-\d+\)/g) ?? []).toEqual([]);
    });
  }
});
