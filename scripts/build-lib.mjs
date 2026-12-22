#!/usr/bin/env node
// Builds one publishable workspace package into its lib/ (run via `npm run build:lib` in the package, which
// calls this with the package directory; `npm pack`/`npm publish` run it first via prepack).
//
//   lib/**/*.js     compiled Solid output (the "default" export condition)
//   lib/**/*.d.ts   type declarations
//   lib/solid/**    JSX-preserving output (the "solid" condition: Solid-aware bundlers compile it
//                   themselves, which SSR/hydration needs). Plain-TypeScript modules compile the same in both
//                   trees (scripts/plain-modules.mjs), so lib/solid/ has a one-line `export *` of their lib/ copy
//   lib/**/*.css    every stylesheet next to the compiled module that imports it; the solid tree's
//                   `./X.css` imports are rewritten to point at these, so each stylesheet ships once
//   lib/entries/*    per-component entry points (`@neaguio/design-system/button`, core only), see
//                    scripts/entries.mjs;
//                    lib/solid/entries/* is the same for the solid tree
//
// Relative imports in the tsc output are made fully specified ("./Button" -> "./Button.js"/".jsx") so the
// types resolve under `moduleResolution: "nodenext"` and the solid tree works in any bundler.
import { execFileSync } from "node:child_process";
import { transform as minifyCss } from "lightningcss";
import { transformSync as minifyJs } from "esbuild";
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve as resolvePath, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { componentEntries, entrySource } from "./entries.mjs";
import { plainModules } from "./plain-modules.mjs";

const pkgDir = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", process.argv[2] ?? "packages/core");
const root = join(pkgDir, "..", ".."); // the workspace root, where node_modules lives
const srcDir = join(pkgDir, "src");
const lib = join(pkgDir, "lib");
const pkgName = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8")).name;
const bin = (name) => join(root, "node_modules", ".bin", name);
const run = (cmd, args) => execFileSync(cmd, args, { cwd: pkgDir, stdio: "inherit" });

rmSync(lib, { recursive: true, force: true });
run(bin("vite"), ["build", "--config", "vite.lib.config.ts", "--logLevel", "warn"]);
run(bin("tsc"), ["-p", "tsconfig.build.json"]);

const css = globSync("**/*.css", { cwd: srcDir });
for (const file of css) cpSync(join(srcDir, file), join(lib, file));
// Minify the single shared copy of each stylesheet (the source stays readable); custom properties,
// layers and container queries are preserved, and the smoke test renders against the result.
for (const file of css) {
  const target = join(lib, file);
  writeFileSync(target, Buffer.from(minifyCss({ filename: file, code: readFileSync(target), minify: true }).code));
}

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
// The compiled barrel drops the side-effect-only styles import (Rollup tree-shakes it); restore it so the
// compiled tree loads the token/theme stylesheets like the solid tree does.
if (pkgName === "@neaguio/design-system" && existsSync(join(lib, "index.js")) && existsSync(join(lib, "styles.js"))) {
  const idx = join(lib, "index.js");
  const code = readFileSync(idx, "utf8");
  if (!code.includes('import "./styles.js"')) writeFileSync(idx, 'import "./styles.js";\n' + code);
}
for (const file of globSync("lib/**/*.d.ts", { cwd: pkgDir })) {
  const abs = join(pkgDir, file);
  writeFileSync(abs, readFileSync(abs, "utf8").replace(/^import\s+["'][^"']+\.css["'];\n/gm, ""));
  specify(abs, (base) => (existsSync(`${base}.d.ts`) ? `${base}.js` : undefined));
}
for (const file of globSync("lib/solid/**/*.{js,jsx}", { cwd: pkgDir })) {
  specify(join(pkgDir, file), (base) => [".js", ".jsx"].map((e) => base + e).find(existsSync));
}

// Written after `specify` so the entries' (already fully specified) imports are left alone.
const entries = pkgName === "@neaguio/design-system" ? componentEntries(readFileSync(join(srcDir, "index.ts"), "utf8")) : [];
for (const dir of ["lib/entries", "lib/solid/entries"]) mkdirSync(join(pkgDir, dir), { recursive: true });
for (const entry of entries) {
  const solidExt = [".jsx", ".js"].find((e) => existsSync(join(lib, "solid", entry.module + e)));
  if (!existsSync(join(lib, `${entry.module}.js`)) || !solidExt) throw new Error(`entry "${entry.name}": ${entry.module} was not built`);
  writeFileSync(join(lib, "entries", `${entry.name}.js`), entrySource(entry));
  writeFileSync(join(lib, "entries", `${entry.name}.d.ts`), entrySource(entry, { declaration: true }));
  writeFileSync(join(lib, "solid", "entries", `${entry.name}.js`), entrySource(entry, { ext: solidExt }));
}

// Plain modules ship once: their lib/solid/ copy becomes `export * from` the lib/ one. Rollup kept only the exports that
// other modules use, and both trees import the same names, but check: every name a lib/solid/ module (entry points
// included) imports from a plain module must be exported by its lib/ copy.
/** Names a module exports, read from tsc's or Rollup's output. */
const exportNames = (code) => [
  ...[...code.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([\w$]+)/gm)].map((m) => m[1]),
  ...[...code.matchAll(/^export\s*\{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean)),
];
const plain = new Map(plainModules(srcDir).map((m) => [join(lib, "solid", `${m}.js`), new Set()]));
for (const file of globSync("lib/solid/**/*.{js,jsx}", { cwd: pkgDir }).map((f) => join(pkgDir, f))) {
  for (const [, clause, spec] of readFileSync(file, "utf8").matchAll(/^\s*(?:import|export)\s*([^"';]*?)\s*from\s*["'](\.{1,2}\/[^"']+)["']/gm)) {
    const names = plain.get(join(dirname(file), spec));
    if (!names) continue;
    const braces = clause.match(/\{([^}]*)\}/)?.[1] ?? "";
    if (clause.includes("*")) names.add("*");
    if (/^[\w$]+\s*(,|$)/.test(clause)) names.add("default");
    for (const item of braces.split(",").map((s) => s.trim()).filter(Boolean)) names.add(item.split(/\s+as\s+/)[0]);
  }
}
for (const [solid, names] of plain) {
  if (!existsSync(solid)) continue; // not reachable from the build's entries, so not shipped
  if (names.has("default")) throw new Error(`${relative(root, solid)}: \`export *\` would drop the default export lib/solid/ imports`);
  const shared = join(lib, relative(join(lib, "solid"), solid));
  const own = exportNames(readFileSync(solid, "utf8")), available = exportNames(readFileSync(shared, "utf8"));
  const missing = (names.has("*") ? own : [...names]).filter((n) => !available.includes(n));
  if (missing.length) throw new Error(`${relative(root, shared)} lacks ${missing.join(", ")}, which lib/solid/ imports`);
  writeFileSync(solid, `export * from "${relative(dirname(solid), shared).split(sep).join("/")}";\n`);
}

// Minify the JSX-preserving tree last (after the plain-module dedup above reads its exports): esbuild with
// jsx: "preserve" minifies the JavaScript and drops comments but leaves JSX for Solid-aware bundlers, and
// keeps the side-effect stylesheet imports and fully specified relative specifiers.
for (const file of globSync("lib/solid/**/*.{js,jsx}", { cwd: pkgDir })) {
  const abs = join(pkgDir, file);
  const { code } = minifyJs(readFileSync(abs, "utf8"), {
    loader: file.endsWith(".jsx") ? "jsx" : "js",
    jsx: "preserve",
    target: "es2022",
    minify: true,
  });
  writeFileSync(abs, code);
}

console.log(`lib/ built for ${pkgName} (${css.length} stylesheets${entries.length ? `, ${entries.length} component entry points` : ""})`);
