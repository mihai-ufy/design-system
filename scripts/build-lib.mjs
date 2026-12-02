#!/usr/bin/env node
// Builds the publishable package into lib/ (run via `npm run build:lib`; `npm pack`/`npm publish` run it first).
//
//   lib/**/*.js     compiled Solid output (the "default" export condition)
//   lib/**/*.d.ts   type declarations
//   lib/solid/**    JSX-preserving output (the "solid" condition: Solid-aware bundlers compile it
//                   themselves, which SSR/hydration needs)
//   lib/**/*.css    every stylesheet next to the compiled module that imports it; the solid tree's
//                   `./X.css` imports are rewritten to point at these, so each stylesheet ships once
//   lib/registry.json  the `ds` CLI's registry (cli/registry.json), minified
//   lib/entries/*    per-component entry points (`@neaguio/design-system/button`), see scripts/entries.mjs;
//                    lib/solid/entries/* is the same for the solid tree
//
// Relative imports in the tsc output are made fully specified ("./Button" -> "./Button.js"/".jsx") so the
// types resolve under `moduleResolution: "nodenext"` and the solid tree works in any bundler.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { componentEntries, entrySource } from "./entries.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lib = join(root, "lib");
const bin = (name) => join(root, "node_modules", ".bin", name);
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit" });

rmSync(lib, { recursive: true, force: true });
run(bin("vite"), ["build", "--config", "vite.lib.config.ts", "--logLevel", "warn"]);
run(bin("tsc"), ["-p", "tsconfig.build.json"]);

const css = globSync("src/**/*.css", { cwd: root }).filter((f) => !f.startsWith(join("src", "docs")));
for (const file of css) cpSync(join(root, file), join(lib, relative("src", file)));
const registry = JSON.parse(readFileSync(join(root, "cli", "registry.json"), "utf8"));
writeFileSync(join(lib, "registry.json"), JSON.stringify(registry));

/** Points a stylesheet import from lib/solid/** at the single copy in lib/ (declarations drop theirs first). */
function sharedCss(dir, spec) {
  const solid = join(lib, "solid");
  const target = join(dir, spec);
  if (!target.startsWith(solid + sep)) return spec;
  const shared = join(lib, relative(solid, target));
  if (!existsSync(shared)) throw new Error(`${relative(root, dir)}: no stylesheet for "${spec}"`);
  return relative(dir, shared).split(sep).join("/");
}
/** Rewrites relative specifiers in `file` to the file they point at, using `ext(base)` to pick it. */
function specify(file, ext) {
  const dir = dirname(file);
  const src = readFileSync(file, "utf8").replace(
    /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"']+)\2/g,
    (m, pre, q, spec) => {
      if (/\.(js|jsx)$/.test(spec)) return m;
      if (spec.endsWith(".css")) return `${pre}${q}${sharedCss(dir, spec)}${q}`;
      const target = [spec, `${spec}/index`].map((s) => ext(join(dir, s))).find(Boolean);
      if (!target) throw new Error(`${relative(root, file)}: cannot resolve "${spec}"`);
      return `${pre}${q}${spec}${target.slice(join(dir, spec).length)}${q}`;
    },
  );
  writeFileSync(file, src);
}
for (const file of globSync("lib/**/*.d.ts", { cwd: root })) {
  const abs = join(root, file);
  writeFileSync(abs, readFileSync(abs, "utf8").replace(/^import\s+["'][^"']+\.css["'];\n/gm, ""));
  specify(abs, (base) => (existsSync(`${base}.d.ts`) ? `${base}.js` : undefined));
}
for (const file of globSync("lib/solid/**/*.{js,jsx}", { cwd: root })) {
  specify(join(root, file), (base) => [".js", ".jsx"].map((e) => base + e).find(existsSync));
}

// Written after `specify` so the entries' (already fully specified) imports are left alone.
const entries = componentEntries(readFileSync(join(root, "src", "index.ts"), "utf8"));
for (const dir of ["lib/entries", "lib/solid/entries"]) mkdirSync(join(root, dir), { recursive: true });
for (const entry of entries) {
  const solidExt = [".jsx", ".js"].find((e) => existsSync(join(lib, "solid", entry.module + e)));
  if (!existsSync(join(lib, `${entry.module}.js`)) || !solidExt) throw new Error(`entry "${entry.name}": ${entry.module} was not built`);
  writeFileSync(join(lib, "entries", `${entry.name}.js`), entrySource(entry));
  writeFileSync(join(lib, "entries", `${entry.name}.d.ts`), entrySource(entry, { declaration: true }));
  writeFileSync(join(lib, "solid", "entries", `${entry.name}.js`), entrySource(entry, { ext: solidExt }));
}

console.log(`lib/ built (${css.length} stylesheets, ${entries.length} component entry points)`);
