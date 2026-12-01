// Runs every component spec against a built app: `npm run build && node tests/bombadil/run.mjs [slug...]`.
// Needs a chromium on PATH (or CHROME in PATH); BOMBADIL_ORIGIN defaults to vite preview.
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
const origin = process.env.BOMBADIL_ORIGIN ?? "http://localhost:4173";
const limit = process.env.BOMBADIL_TIME ?? "20s";
const dir = new URL("./", import.meta.url).pathname;
const only = process.argv.slice(2);
const slugs = readdirSync(dir).filter((f) => f.endsWith(".spec.ts")).map((f) => f.replace(".spec.ts", "")).filter((s) => !only.length || only.includes(s));
const failed = [];
for (const slug of slugs) {
  const r = spawnSync("npx", ["bombadil", "browser", "test", "--headless", "--no-sandbox", "--exit-on-violation", `--time-limit=${limit}`,
    "--output-path", `/tmp/bombadil-${slug}.bin`, "--output-path-overwrite", `${origin}/#/components/${slug}`, `${dir}${slug}.spec.ts`], { encoding: "utf8" });
  const bad = r.status !== 0;
  console.log(`${bad ? "FAIL" : "ok  "} ${slug}`);
  if (bad) { failed.push(slug); console.log((r.stdout + r.stderr).split("\n").slice(-25).join("\n")); }
}
console.log(`${slugs.length - failed.length}/${slugs.length} passed`);
process.exit(failed.length ? 1 : 0);
