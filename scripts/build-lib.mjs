#!/usr/bin/env node
// Builds the publishable package into lib/ (run via `npm run build:lib`; `npm pack`/`npm publish` run it first).
//
//   lib/**/*.js     compiled Solid output (the "default" export condition)
//   lib/**/*.d.ts   type declarations
//   lib/solid/**    JSX-preserving output (the "solid" condition: Solid-aware bundlers compile it
//                   themselves, which SSR/hydration needs)
//   **/*.css        every stylesheet next to the module that imports it
//
// Relative imports in the tsc output are made fully specified ("./Button" -> "./Button.js"/".jsx") so the
// types resolve under `moduleResolution: "nodenext"` and the solid tree works in any bundler.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lib = join(root, "lib");
const bin = (name) => join(root, "node_modules", ".bin", name);
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit" });

rmSync(lib, { recursive: true, force: true });
run(bin("vite"), ["build", "--config", "vite.lib.config.ts", "--logLevel", "warn"]);
run(bin("tsc"), ["-p", "tsconfig.build.json"]);

const css = globSync("src/**/*.css", { cwd: root }).filter((f) => !f.startsWith(join("src", "docs")));
for (const file of css) {
  const rel = relative("src", file);
  for (const out of [lib, join(lib, "solid")]) cpSync(join(root, file), join(out, rel));
}
/** Rewrites relative specifiers in `file` to the file they point at, using `ext(base)` to pick it. */
function specify(file, ext) {
  const dir = dirname(file);
  const src = readFileSync(file, "utf8").replace(
    /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"']+)\2/g,
    (m, pre, q, spec) => {
      if (/\.(css|js|jsx)$/.test(spec)) return m;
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

console.log(`lib/ built (${css.length} stylesheets)`);
