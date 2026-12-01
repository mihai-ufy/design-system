// Runs every page spec against a running app: `npm run build && npx vite preview` then
// `node tests/bombadil/run.mjs [filter...]`, where a filter matches a route ("components/button") or a slug ("button").
// Needs a chromium on PATH; BOMBADIL_ORIGIN defaults to vite preview, BOMBADIL_TIME to 20s per page.
// BOMBADIL_SMOOTH=1 keeps smooth scrolling on (Bombadil disables it), to catch mid-animation bugs.
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
const origin = process.env.BOMBADIL_ORIGIN ?? "http://localhost:4173";
const limit = process.env.BOMBADIL_TIME ?? "20s";
const dir = new URL("./", import.meta.url).pathname;
const filters = process.argv.slice(2);
const env = process.env.BOMBADIL_SMOOTH ? { ...process.env, PATH: `${dir}smooth:${process.env.PATH}` } : process.env;
const routes = readdirSync(dir, { recursive: true })
  .filter((f) => f.endsWith(".spec.ts"))
  .map((f) => f.replace(/\.spec\.ts$/, ""))
  .filter((r) => !filters.length || filters.some((q) => r === q || r.endsWith(`/${q}`)))
  .sort();
const failed = [];
for (const route of routes) {
  const out = `/tmp/bombadil-${route.replace("/", "-")}.bin`;
  const r = spawnSync("npx", ["bombadil", "browser", "test", "--headless", "--no-sandbox", "--exit-on-violation", `--time-limit=${limit}`,
    "--output-path", out, "--output-path-overwrite", `${origin}/#/${route}`, `${dir}${route}.spec.ts`], { encoding: "utf8", env });
  const bad = r.status !== 0;
  console.log(`${bad ? "FAIL" : "ok  "} ${route}`);
  if (bad) { failed.push(route); console.log((r.stdout + r.stderr).split("\n").slice(-25).join("\n")); }
}
console.log(`${routes.length - failed.length}/${routes.length} passed`);
process.exit(failed.length ? 1 : 0);
