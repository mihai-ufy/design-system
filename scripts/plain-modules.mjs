// Library modules that ship once, for both export conditions (see build-lib.mjs).
//
// A module written in plain TypeScript (.ts) that imports no JSX module, directly or through other modules, compiles to
// the same JavaScript for the "default" (lib/) and the "solid" (lib/solid/) trees, so build-lib.mjs replaces its
// lib/solid/ copy with a one-line `export * from` the lib/ module. Modules that only declare types are left out: they
// have no JavaScript to share.
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** Runtime imports: static (not `import type`/`export type`), re-exports, side-effect and dynamic imports. */
const IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s*)?["'](\.{1,2}\/[^"']+)["']|\bimport\s*\(\s*["'](\.{1,2}\/[^"']+)["']/gm;
/** Whether the module compiles to any JavaScript: a runtime export, or a side-effect import (styles.ts). */
const hasCode = (text) => /^export\s+(?!type\b|interface\b|declare\b)/m.test(text) || /^import\s*["']/m.test(text);

/** @returns {string[]} src-relative module paths without extension, e.g. "components/layer", "icons/sets/tabler". */
export function plainModules(root) {
  const src = join(root, "src");
  const read = (file) => readFileSync(join(src, file), "utf8");
  const resolve = (from, spec) => {
    const file = [".ts", ".tsx", "/index.ts", "/index.tsx"].map((ext) => join(dirname(from), spec + ext)).find((f) => existsSync(join(src, f)));
    if (!file) throw new Error(`src/${from}: cannot resolve "${spec}"`);
    return file;
  };
  const files = globSync("**/*.{ts,tsx}", { cwd: src }).map((f) => f.split("\\").join("/"))
    .filter((f) => !f.startsWith("docs/") && !f.endsWith(".d.ts") && f !== "main.tsx");
  const imports = new Map(files.map((f) => [f, [...read(f).matchAll(IMPORT)].map((m) => m[1] ?? m[2]).filter((s) => !s.endsWith(".css")).map((s) => resolve(f, s))]));
  // JSX reaches a module through any of its imports: grow the set from the .tsx files until nothing changes (import
  // cycles included).
  const jsx = new Set(files.filter((f) => f.endsWith(".tsx")));
  for (let grew = true; grew;) {
    grew = false;
    for (const f of files) if (!jsx.has(f) && imports.get(f).some((i) => jsx.has(i))) { jsx.add(f); grew = true; }
  }
  return files.filter((f) => !jsx.has(f) && hasCode(read(f))).map((f) => f.slice(0, -3)).sort();
}
