#!/usr/bin/env node
// Consumer smoke test for the published package (`npm run test:package`): packs the tarball, unpacks it
// into a throwaway app under .smoke/ and checks that it
//   1. type-checks against the shipped .d.ts with `moduleResolution: "nodenext"`,
//   2. builds and renders with plain Vite (compiled "default" export condition),
//   3. builds and renders with vite-plugin-solid (JSX-preserving "solid" condition),
//   4. builds and renders from per-component entry points (`/button`) under both conditions, without the root barrel,
//   5. server-renders with vite-plugin-solid in SSR mode,
//   6. runs the shipped `ds` CLI against its packed registry and token file,
//   7. ships no module that imports a package other than its peer dependencies (no `@kobalte/core`, which used to be an
//      optional peer, nor `@floating-ui/dom`, which used to be a dependency),
//   8. builds an app and runs the `ds` CLI against a linked checkout: a symlink to the repository in node_modules,
//      which resolves lib/ as built and cli/ds.mjs as committed, the way a bind mount or an `ln -s` does.
// Both apps sit inside the repo so solid-js and Vite resolve from the repo's node_modules.
import { execFileSync } from "node:child_process";
import { globSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { build } from "vite";
import solid from "vite-plugin-solid";
import { JSDOM } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const corePkg = JSON.parse(readFileSync(join(root, "packages/core/package.json"), "utf8"));
const iconsPkg = JSON.parse(readFileSync(join(root, "packages/icons/package.json"), "utf8"));
const cliPkg = JSON.parse(readFileSync(join(root, "packages/cli/package.json"), "utf8"));
const pkg = corePkg; // the smoke app's imports and `dependencies` key on the core package
const app = join(root, ".smoke");
const installed = join(app, "node_modules", ...pkg.name.split("/"));
const installedIcons = join(app, "node_modules", ...iconsPkg.name.split("/"));
const installedCli = join(app, "node_modules", ...cliPkg.name.split("/"));
const write = (file, text, base = app) => { const to = join(base, file); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); };
const step = (name) => console.log(`\n> ${name}`);

rmSync(app, { recursive: true, force: true });
mkdirSync(installed, { recursive: true });
mkdirSync(installedIcons, { recursive: true });
mkdirSync(installedCli, { recursive: true });

step("build + npm pack (core, icons, CLI)");
execFileSync("npm", ["run", "build:lib"], { cwd: root, stdio: "inherit" });
for (const [dir, dest] of [["packages/core", installed], ["packages/icons", installedIcons], ["packages/cli", installedCli]]) {
  const packed = JSON.parse(execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", app], { cwd: join(root, dir), encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }));
  // npm 10 prints an array of packed packages; npm 12 (used by the release workflow) an object keyed by package name.
  const [{ filename }] = Array.isArray(packed) ? packed : Object.values(packed);
  execFileSync("tar", ["-xzf", join(app, filename), "-C", dest, "--strip-components=1"]);
}

// Consumer code: JSX (for the solid-plugin builds and tsc) and plain JS (for the compiled build).
const imports = `import { Button, Card, Badge, type ButtonProps } from "${pkg.name}";
import { Icon, IconProvider, ICON_NAMES } from "${iconsPkg.name}";
import { tabler } from "${iconsPkg.name}/sets/tabler";`;
const appSource = `${imports}
const props: ButtonProps = { variant: "primary" };
export const App = () => (
  <IconProvider set={tabler}>
    <Card><Badge>{ICON_NAMES.length}</Badge><Button {...props}><Icon name="search" />Smoke</Button></Card>
  </IconProvider>
);
`;
const mainSource = `import { render } from "@solidjs/web";\nimport { App } from "./App.tsx";\nrender(() => <App />, document.getElementById("root")!);\n`;
write("src/App.tsx", appSource);
write("src/main.tsx", mainSource);
write("src/server.tsx", `import { renderToString } from "@solidjs/web";\nimport { App } from "./App.tsx";\nexport const html = () => renderToString(() => <App />);\n`);
write("src/plain.js", `import { render, createComponent } from "@solidjs/web";
import { Button } from "${pkg.name}";
import { Icon, IconProvider } from "${iconsPkg.name}";
import { tabler } from "${iconsPkg.name}/sets/tabler";
render(() => createComponent(IconProvider, { set: tabler, get children() {
  return createComponent(Button, { variant: "primary", get children() { return [createComponent(Icon, { name: "search" }), "Smoke"]; } });
} }), document.getElementById("root"));
`);
// Per-component entry points only: these builds must not load the root barrel. Tooltip is here for its positioning
// (components/floating.js), one of the plain modules that lib/solid/ re-exports from lib/ instead of shipping twice.
write("src/subpath.tsx", `import { Button, type ButtonProps } from "${pkg.name}/button";
import { Card } from "${pkg.name}/card";
import { Tooltip } from "${pkg.name}/tooltip";
import { Icon, IconProvider } from "${iconsPkg.name}";
import { tabler } from "${iconsPkg.name}/sets/tabler";
import { render } from "@solidjs/web";
const props: ButtonProps = { variant: "primary" };
render(() => (
  <IconProvider set={tabler}><Card><Tooltip content="Tip"><Button {...props}><Icon name="search" />Smoke</Button></Tooltip></Card></IconProvider>
), document.getElementById("root")!);
`);
write("src/subpath.js", `import { render, createComponent } from "@solidjs/web";
import { Button } from "${pkg.name}/button";
import { Tooltip } from "${pkg.name}/tooltip";
import { Icon } from "${iconsPkg.name}";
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
write("package.json", JSON.stringify({ name: "smoke", private: true, type: "module", dependencies: { [pkg.name]: pkg.version, [iconsPkg.name]: iconsPkg.version, [cliPkg.name]: cliPkg.version } }));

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
// Run it the way a consumer runs it, through the node_modules/.bin symlink npm writes, not through `node`: the
// executable bit of the bin is what the shell checks, and npm only chmods the bin of a package it installs.
const packedBin = join(app, "node_modules", ".bin", "ds");
mkdirSync(dirname(packedBin), { recursive: true });
symlinkSync(join(installedCli, cliPkg.bin.ds), packedBin);
const ds = (...args) => JSON.parse(execFileSync(packedBin, [...args, "--json"], { encoding: "utf8" }));
assert.equal(ds("docs", "lookup", "Button").name, "Button", "ds docs lookup Button");
assert.ok(ds("tokens", "primary").length > 0, "ds tokens primary");
// The generated index ships in lib/, so the answers a consumer gets are the ones a clone gives.
assert.ok(ds("template", "login-01").components.length > 0, "ds template login-01");
assert.ok(ds("component", "TextField").props.length > 0, "ds component TextField");
console.log("  ok: ds reads the packed registry, index and tokens through the .bin symlink");

step("linked checkout (npm link): build and the ds CLI");
// A symlink to the repository instead of a copy: the app resolves lib/ as built and cli/ds.mjs as committed.
const linked = join(app, "linked");
const linkedNodeModules = join(linked, "node_modules", ...pkg.name.split("/"));
mkdirSync(dirname(linkedNodeModules), { recursive: true });
symlinkSync(join(root, "packages/core"), linkedNodeModules, "dir");
const linkedIcons = join(linked, "node_modules", ...iconsPkg.name.split("/"));
mkdirSync(dirname(linkedIcons), { recursive: true });
symlinkSync(join(root, "packages/icons"), linkedIcons, "dir");
// vite-plugin-solid reads the app's dependencies, so the linked app declares the package like any consumer.
write("package.json", JSON.stringify({ name: "smoke-linked", private: true, type: "module", dependencies: { [pkg.name]: pkg.version, [iconsPkg.name]: iconsPkg.version, [cliPkg.name]: cliPkg.version } }), linked);
write("src/App.tsx", appSource, linked);
write("src/main.tsx", mainSource, linked);
write("index.html", page("main.tsx"), linked);
assertRendered(await client("linked", "index.html", [solid()], linked), "linked checkout");
// npm's own layout: node_modules/.bin/ds points at the bin inside the linked package.
const linkedBin = join(linked, "node_modules", ".bin", "ds");
mkdirSync(dirname(linkedBin), { recursive: true });
symlinkSync(join(root, "packages/cli", cliPkg.bin.ds), linkedBin);
assert.equal(execFileSync(linkedBin, ["-V"], { encoding: "utf8" }).trim(), cliPkg.version, "ds from a linked checkout");
console.log("  ok: a symlinked checkout builds, and ds runs from node_modules/.bin");

step("only peer dependencies");
// The package has no dependencies of its own: shipped modules import only solid-js and @solidjs/web.
const peers = [...Object.keys(pkg.peerDependencies), ...Object.keys(pkg.dependencies ?? {})];
assert.deepEqual(Object.keys(pkg.dependencies ?? {}), [iconsPkg.name], "core depends only on the icons package");
const foreign = [installed, installedIcons].flatMap((dir) =>
  globSync("lib/**/*.{js,jsx}", { cwd: dir }).flatMap((f) =>
    [...readFileSync(join(dir, f), "utf8").matchAll(/^\s*(?:import|export)\s[^"';]*?\bfrom\s*["']([^"']+)["']|^\s*import\s*["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']/gm)]
      .map((m) => m[1] ?? m[2] ?? m[3]).filter((spec) => !spec.startsWith(".") && !peers.some((p) => spec === p || spec.startsWith(`${p}/`)))
      .map((spec) => `${dir}/${f}: ${spec}`)));
assert.deepEqual(foreign, [], "shipped modules import packages other than the peer/declared dependencies");
console.log(`  ok: shipped modules import only ${peers.join(" and ")}`);

rmSync(app, { recursive: true, force: true });
console.log("\npackage smoke test passed");
