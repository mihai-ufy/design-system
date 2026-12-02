#!/usr/bin/env node
// Consumer smoke test for the published package (`npm run test:package`): packs the tarball, unpacks it
// into a throwaway app under .smoke/ and checks that it
//   1. type-checks against the shipped .d.ts with `moduleResolution: "nodenext"`,
//   2. builds and renders with plain Vite (compiled "default" export condition),
//   3. builds and renders with vite-plugin-solid (JSX-preserving "solid" condition),
//   4. server-renders with vite-plugin-solid in SSR mode,
//   5. runs the shipped `ds` CLI against its packed registry.
// The app sits inside the repo so solid-js, Kobalte and Vite resolve from the repo's node_modules.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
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
write("index.html", `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`);
write("plain.html", `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/plain.js"></script></body></html>`);
write("tsconfig.json", JSON.stringify({
  compilerOptions: {
    target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", jsx: "preserve", jsxImportSource: "@solidjs/web",
    strict: true, noEmit: true, allowImportingTsExtensions: true, skipLibCheck: false, types: [],
  },
  include: ["src/App.tsx", "src/main.tsx", "src/server.tsx"],
}));
// Listing the dependency matters: vite-plugin-solid reads it to bundle Solid libraries for SSR.
write("package.json", JSON.stringify({ name: "smoke", private: true, type: "module", dependencies: { [pkg.name]: pkg.version } }));

step("tsc (nodenext) against the shipped types");
execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", join(app, "tsconfig.json")], { stdio: "inherit" });

/** Builds index.html/plain.html, runs the bundle in jsdom and returns the rendered DOM + emitted CSS. */
async function client(name, html, plugins) {
  const outDir = join(app, "dist", name);
  await build({ root: app, configFile: false, logLevel: "warn", plugins, build: { outDir, rollupOptions: { input: join(app, html) } } });
  const assets = join(outDir, "assets");
  const read = (ext) => readdirSync(assets).filter((f) => f.endsWith(ext)).map((f) => readFileSync(join(assets, f), "utf8")).join("\n");
  const dom = new JSDOM(`<!doctype html><div id="root"></div>`, { runScripts: "outside-only" });
  dom.window.eval(read(".js").replace(/^import\s.*$/gm, ""));
  return { root: dom.window.document.getElementById("root"), css: read(".css") };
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

step("vite build without the Solid plugin (compiled output)");
assertRendered(await client("plain", "plain.html", []), "compiled");

step("vite build with vite-plugin-solid (solid condition)");
assertRendered(await client("solid", "index.html", [solid()]), "solid");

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

rmSync(app, { recursive: true, force: true });
console.log("\npackage smoke test passed");
