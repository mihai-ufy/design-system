#!/usr/bin/env node
// Consumer smoke test for the published package (`npm run test:package`): packs the tarball, unpacks it
// into a throwaway app under .smoke/ and checks that it
//   1. type-checks against the shipped .d.ts with `moduleResolution: "nodenext"`,
//   2. builds and renders with plain Vite (compiled "default" export condition),
//   3. builds and renders with vite-plugin-solid (JSX-preserving "solid" condition),
//   4. builds and renders from per-component entry points (`/button`) under both conditions, without the root barrel,
//   5. server-renders with vite-plugin-solid in SSR mode,
//   6. runs the shipped `ds` CLI against its packed registry,
//   7. builds and renders from per-component entry points with no `@kobalte/core` installed (it is an optional
//      peer), and only the entry points in KOBALTE_ENTRIES import it.
// The app sits inside the repo so solid-js, Kobalte and Vite resolve from the repo's node_modules; step 7
// copies it to the OS temp dir, where Kobalte cannot be found.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { build } from "vite";
import solid from "vite-plugin-solid";
import { JSDOM } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const app = join(root, ".smoke");
const installed = join(app, "node_modules", ...pkg.name.split("/"));
const write = (file, text) => { mkdirSync(dirname(join(app, file)), { recursive: true }); writeFileSync(join(app, file), text); };
const step = (name) => console.log(`\n> ${name}`);

// Per-component entry points that need `@kobalte/core` installed (directly or through Popover, Menu, …).
// The root entry needs it too. Keep in sync with README.md and the Installation docs page.
const KOBALTE_ENTRIES = [
  "ai-context", "alert-dialog", "command-menu", "context-card", "context-menu", "date-picker", "drawer", "menu",
  "menubar", "modal", "model-selector", "popover", "select", "split-button", "toast",
];

rmSync(app, { recursive: true, force: true });
mkdirSync(installed, { recursive: true });

step("build + npm pack");
execFileSync("npm", ["run", "build:lib"], { cwd: root, stdio: "inherit" });
const packed = JSON.parse(execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", app], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }));
// npm 10 prints an array of packed packages; npm 12 (used by the release workflow) an object keyed by package name.
const [{ filename }] = Array.isArray(packed) ? packed : Object.values(packed);
execFileSync("tar", ["-xzf", join(app, filename), "-C", installed, "--strip-components=1"]);

// Consumer code: JSX (for the solid-plugin builds and tsc) and plain JS (for the compiled build).
const imports = `import { Button, Card, Badge, Icon, IconProvider, ICON_NAMES, type ButtonProps } from "${pkg.name}";
import { tabler } from "${pkg.name}/icons/tabler";`;
write("src/App.tsx", `${imports}
const props: ButtonProps = { variant: "primary" };
export const App = () => (
  <IconProvider set={tabler}>
    <Card><Badge>{ICON_NAMES.length}</Badge><Button {...props}><Icon name="search" />Smoke</Button></Card>
  </IconProvider>
);
`);
write("src/main.tsx", `import { render } from "@solidjs/web";\nimport { App } from "./App.tsx";\nrender(() => <App />, document.getElementById("root")!);\n`);
write("src/server.tsx", `import { renderToString } from "@solidjs/web";\nimport { App } from "./App.tsx";\nexport const html = () => renderToString(() => <App />);\n`);
write("src/plain.js", `import { render, createComponent } from "@solidjs/web";
import { Button, Icon, IconProvider } from "${pkg.name}";
import { tabler } from "${pkg.name}/icons/tabler";
render(() => createComponent(IconProvider, { set: tabler, get children() {
  return createComponent(Button, { variant: "primary", get children() { return [createComponent(Icon, { name: "search" }), "Smoke"]; } });
} }), document.getElementById("root"));
`);
// Per-component entry points only: these builds must not load the root barrel. Tooltip is here because it needs
// @floating-ui/dom but not Kobalte, which the no-Kobalte builds below check.
write("src/subpath.tsx", `import { Button, type ButtonProps } from "${pkg.name}/button";
import { Card } from "${pkg.name}/card";
import { Tooltip } from "${pkg.name}/tooltip";
import { Icon, IconProvider } from "${pkg.name}/icons";
import { tabler } from "${pkg.name}/icons/tabler";
import { render } from "@solidjs/web";
const props: ButtonProps = { variant: "primary" };
render(() => (
  <IconProvider set={tabler}><Card><Tooltip content="Tip"><Button {...props}><Icon name="search" />Smoke</Button></Tooltip></Card></IconProvider>
), document.getElementById("root")!);
`);
write("src/subpath.js", `import { render, createComponent } from "@solidjs/web";
import { Button } from "${pkg.name}/button";
import { Tooltip } from "${pkg.name}/tooltip";
import { Icon } from "${pkg.name}/icons";
render(() => createComponent(Tooltip, { content: "Tip", get children() {
  return createComponent(Button, { variant: "primary", get children() { return [createComponent(Icon, { name: "search" }), "Smoke"]; } });
} }), document.getElementById("root"));
`);
const page = (src) => `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/${src}"></script></body></html>`;
write("index.html", page("main.tsx"));
write("plain.html", page("plain.js"));
write("subpath.html", page("subpath.tsx"));
write("subpath-plain.html", page("subpath.js"));
write("tsconfig.json", JSON.stringify({
  compilerOptions: {
    target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", jsx: "preserve", jsxImportSource: "@solidjs/web",
    strict: true, noEmit: true, allowImportingTsExtensions: true, skipLibCheck: false, types: [],
  },
  include: ["src/App.tsx", "src/main.tsx", "src/server.tsx", "src/subpath.tsx"],
}));
// Listing the dependency matters: vite-plugin-solid reads it to bundle Solid libraries for SSR.
write("package.json", JSON.stringify({ name: "smoke", private: true, type: "module", dependencies: { [pkg.name]: pkg.version } }));

step("tsc (nodenext) against the shipped types");
execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", join(app, "tsconfig.json")], { stdio: "inherit" });

/** Builds an html entry, runs the bundle in jsdom and returns the rendered DOM, emitted CSS and bundled module ids. */
async function client(name, html, plugins, dir = app) {
  const outDir = join(dir, "dist", name);
  const { output } = await build({ root: dir, configFile: false, logLevel: "warn", plugins, build: { outDir, rollupOptions: { input: join(dir, html) } } });
  const assets = join(outDir, "assets");
  const read = (ext) => readdirSync(assets).filter((f) => f.endsWith(ext)).map((f) => readFileSync(join(assets, f), "utf8")).join("\n");
  const dom = new JSDOM(`<!doctype html><div id="root"></div>`, { runScripts: "outside-only" });
  dom.window.eval(read(".js").replace(/^import\s.*$/gm, ""));
  const modules = output.flatMap((o) => Object.keys(o.modules ?? {}));
  return { root: dom.window.document.getElementById("root"), css: read(".css"), modules };
}

function assertRendered({ root, css }, label) {
  const button = root.querySelector("button.ds-btn.ds-btn--primary");
  assert.ok(button, `${label}: Button did not render: ${root.innerHTML.slice(0, 200)}`);
  assert.match(button.textContent, /Smoke/, `${label}: Button text`);
  assert.ok(button.querySelector("svg"), `${label}: Icon did not render`);
  assert.match(css, /--ds-primary\s*:/, `${label}: tokens stylesheet missing`);
  assert.match(css, /\.ds-btn--primary/, `${label}: Button stylesheet missing`);
  console.log(`  ok: ${label} renders, ${css.length} bytes of CSS`);
}
function assertTooltip({ root, css }, label) {
  assert.ok(root.querySelector(".ds-tooltip-trigger button.ds-btn"), `${label}: Tooltip did not render around the Button`);
  assert.match(css, /\.ds-tooltip\b/, `${label}: Tooltip stylesheet missing`);
}

step("vite build without the Solid plugin (compiled output)");
assertRendered(await client("plain", "plain.html", []), "compiled");

step("vite build with vite-plugin-solid (solid condition)");
assertRendered(await client("solid", "index.html", [solid()]), "solid");

for (const [label, html, plugins] of [["subpath compiled", "subpath-plain.html", []], ["subpath solid", "subpath.html", [solid()]]]) {
  step(`vite build from per-component entry points (${label})`);
  const result = await client(label.replace(" ", "-"), html, plugins);
  assertRendered(result, label);
  assertTooltip(result, label);
  const barrel = result.modules.filter((id) => /\/lib\/(solid\/)?index\.js$/.test(id));
  assert.deepEqual(barrel, [], `${label}: the root barrel was bundled`);
}

step("vite SSR build with vite-plugin-solid");
const ssrOut = join(app, "dist", "ssr");
await build({
  root: app, configFile: false, logLevel: "warn", plugins: [solid({ ssr: true })],
  build: { ssr: join(app, "src/server.tsx"), outDir: ssrOut },
});
const { html } = await import(pathToFileURL(join(ssrOut, "server.js")).href);
const out = html();
assert.match(out, /class="[^"]*ds-btn[^"]*"/, `SSR: Button missing from ${out.slice(0, 200)}`);
assert.match(out, /<svg/, "SSR: Icon missing");
console.log(`  ok: SSR renders ${out.length} bytes of HTML`);

step("ds CLI from the package");
const ds = (...args) => JSON.parse(execFileSync("node", [join(installed, pkg.bin.ds), ...args, "--json"], { encoding: "utf8" }));
assert.equal(ds("docs", "lookup", "Button").name, "Button", "ds docs lookup Button");
assert.ok(ds("tokens", "primary").length > 0, "ds tokens primary");
console.log("  ok: ds reads the packed registry and tokens");

step("@kobalte/core is an optional peer");
/** Whether a compiled module imports `@kobalte/*`, directly or through its relative imports. */
const kobalteMemo = new Map();
function importsKobalte(file) {
  if (kobalteMemo.has(file)) return kobalteMemo.get(file);
  kobalteMemo.set(file, false); // import cycles
  const specs = [...readFileSync(file, "utf8").matchAll(/^\s*(?:import|export)\b[^"'`]*["']([^"']+)["']/gm)].map((m) => m[1]);
  const result = specs.some((s) => s.startsWith("@kobalte/") || (s.startsWith(".") && s.endsWith(".js") && importsKobalte(resolve(dirname(file), s))));
  kobalteMemo.set(file, result);
  return result;
}
const entriesDir = join(installed, "lib", "entries");
const kobalteEntries = readdirSync(entriesDir).filter((f) => f.endsWith(".js") && importsKobalte(join(entriesDir, f))).map((f) => f.slice(0, -3)).sort();
assert.deepEqual(kobalteEntries, KOBALTE_ENTRIES, "entry points importing @kobalte/core changed: update KOBALTE_ENTRIES, README.md and the Installation docs page");
assert.ok(importsKobalte(join(installed, "lib", "index.js")), "the root entry no longer needs @kobalte/core: update README.md and the Installation docs page");
console.log(`  ok: ${kobalteEntries.length} entry points and the root entry import Kobalte`);

// The same app outside the repo, with Solid linked in but no Kobalte anywhere up the tree.
const bare = mkdtempSync(join(tmpdir(), "ds-smoke-no-kobalte-"));
try {
  for (const f of ["src", "subpath.html", "subpath-plain.html", "package.json"]) cpSync(join(app, f), join(bare, f), { recursive: true });
  cpSync(installed, join(bare, "node_modules", ...pkg.name.split("/")), { recursive: true });
  // Regular dependencies (@floating-ui/dom) are installed with the package, so they are linked in too.
  for (const dep of [...Object.keys(pkg.peerDependencies), ...Object.keys(pkg.dependencies ?? {})].filter((d) => !d.startsWith("@kobalte/"))) {
    mkdirSync(dirname(join(bare, "node_modules", dep)), { recursive: true });
    symlinkSync(join(root, "node_modules", dep), join(bare, "node_modules", dep), "dir");
  }
  for (const [label, html, plugins] of [["no-kobalte compiled", "subpath-plain.html", []], ["no-kobalte solid", "subpath.html", [solid()]]]) {
    const result = await client(label.replace(" ", "-"), html, plugins, bare);
    assertRendered(result, label);
    assertTooltip(result, label);
  }
} finally {
  rmSync(bare, { recursive: true, force: true });
}

rmSync(app, { recursive: true, force: true });
console.log("\npackage smoke test passed");
