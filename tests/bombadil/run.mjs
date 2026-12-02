// Runs every page spec against a running app: `npm run build && npx vite preview` then
// `node tests/bombadil/run.mjs [filter...]`, where a filter matches a route ("components/button") or a slug ("button").
// Needs a chromium on PATH; BOMBADIL_ORIGIN defaults to vite preview, BOMBADIL_TIME to 20s per page,
// BOMBADIL_JOBS to 1 page at a time (raise it to test N pages concurrently).
// BOMBADIL_SMOOTH=1 keeps smooth scrolling on (Bombadil disables it), to catch mid-animation bugs.
import { readdirSync } from "node:fs";
import { spawn } from "node:child_process";
const origin = process.env.BOMBADIL_ORIGIN ?? "http://localhost:4173";
const limit = process.env.BOMBADIL_TIME ?? "20s";
const jobs = Math.max(1, Number.parseInt(process.env.BOMBADIL_JOBS ?? "1", 10) || 1);
const dir = new URL("./", import.meta.url).pathname;
const filters = process.argv.slice(2);
const env = process.env.BOMBADIL_SMOOTH ? { ...process.env, PATH: `${dir}smooth:${process.env.PATH}` } : process.env;
const routes = readdirSync(dir, { recursive: true })
  .filter((f) => f.endsWith(".spec.ts"))
  .map((f) => f.replace(/\.spec\.ts$/, ""))
  .filter((r) => !filters.length || filters.some((q) => r === q || r.endsWith(`/${q}`)))
  .sort();

/** Runs one spec; resolves with its exit status and combined output. */
function test(route) {
  const out = `/tmp/bombadil-${route.replaceAll("/", "-")}.bin`;
  const args = ["bombadil", "browser", "test", "--headless", "--no-sandbox", "--exit-on-violation", `--time-limit=${limit}`,
    "--output-path", out, "--output-path-overwrite", `${origin}/#/${route}`, `${dir}${route}.spec.ts`];
  return new Promise((resolve) => {
    const child = spawn("npx", args, { stdio: ["ignore", "pipe", "pipe"], env });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", (d) => { stdout += d; });
    child.stderr.setEncoding("utf8").on("data", (d) => { stderr += d; });
    child.on("error", (e) => resolve({ status: null, output: stdout + stderr + String(e) }));
    child.on("close", (status) => resolve({ status, output: stdout + stderr }));
  });
}

const failed = [];
let next = 0;
// Each worker takes the next route until none are left; results print as they finish.
async function worker() {
  while (next < routes.length) {
    const route = routes[next++];
    const r = await test(route);
    const bad = r.status !== 0;
    console.log(`${bad ? "FAIL" : "ok  "} ${route}`);
    if (bad) { failed.push(route); console.log(r.output.split("\n").slice(-25).join("\n")); }
  }
}
await Promise.all(Array.from({ length: Math.min(jobs, routes.length) }, worker));
console.log(`${routes.length - failed.length}/${routes.length} passed`);
process.exit(failed.length ? 1 : 0);
