import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Every type a component module exports (props, option shapes, unions used in props) is part of the public API, so
// apps can type wrappers and data without deep imports into the package.
describe("src/index.ts re-exports component types", () => {
  const index = readFileSync("packages/core/src/index.ts", "utf8");
  const exported = new Set([...index.matchAll(/\btype\s+(\w+)/g)].map((m) => m[1]));
  const internal = new Set(["overlayDir.tsx", "disclosure.tsx", "hoverOverlay.tsx", "dialog.tsx", "floating.tsx", "menuBase.tsx"]); // shared helpers, not components
  const dir = "packages/core/src/components";
  for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !internal.has(f))) {
    const types = [...readFileSync(join(dir, f), "utf8").matchAll(/^export (?:interface|type) (\w+)/gm)].map((m) => m[1]);
    if (types.length) it(f, () => expect(types.filter((t) => !exported.has(t))).toEqual([]));
  }
});
