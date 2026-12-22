import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const registry = JSON.parse(readFileSync(join(root, "packages/cli/registry.json"), "utf8"));
const pkg = JSON.parse(readFileSync(join(root, "packages/cli/package.json"), "utf8"));
const run = (...args) => spawnSync("node", [join(root, "packages/cli/ds.mjs"), ...args], { encoding: "utf8" });
const ok = (...args) => { const r = run(...args); assert.equal(r.status, 0, r.stderr); return r.stdout; };
const j = (...args) => JSON.parse(ok(...args, "--json"));

const available = registry.components.filter((c) => c.status === "available");
const planned = registry.components.filter((c) => c.status === "planned");

test("--version prints package version", () => assert.equal(ok("-V").trim(), pkg.version));
test("docs lookup prints imports from the core package name", () => assert.match(ok("docs", "lookup", "Button"), /from "@neaguio\/design-system";/));
// The shell execs the bin, so its mode is what decides: npm, yarn, bun and pnpm chmod the bin of a package they
// install (and `npm link` and a workspace), which hides a missing bit, while a node_modules/.bin/ds that points
// at the repository's own file — a clone, a bind mount, an `ln -s` — runs it as committed.
test("the bin runs through a node_modules/.bin symlink", { skip: process.platform === "win32" && "symlinks need admin rights on Windows" }, () => {
  assert.ok(existsSync(join(root, "packages/cli", pkg.bin.ds)), `${pkg.bin.ds} is missing`);
  const dir = mkdtempSync(join(tmpdir(), "ds-bin-"));
  try {
    const bin = join(dir, "node_modules", ".bin", "ds");
    mkdirSync(dirname(bin), { recursive: true });
    symlinkSync(join(root, "packages/cli", pkg.bin.ds), bin);
    const r = spawnSync(bin, ["-V"], { encoding: "utf8" });
    assert.equal(r.status, 0, r.error?.message ?? r.stderr);
    assert.equal(r.stdout.trim(), pkg.version);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("--help and no args print usage", () => {
  assert.match(ok("--help"), /Usage: ds/);
  assert.match(ok(), /Commands:/);
});
test("unknown command exits 1", () => {
  const r = run("bogus");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Unknown command/);
});
test("validate passes", () => {
  assert.equal(run("validate").status, 0);
  const r = j("validate");
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, []);
});

test("registry has unique names and valid status", () => {
  const names = registry.components.map((c) => c.name.toLowerCase());
  assert.equal(new Set(names).size, names.length);
  for (const c of registry.components) assert.ok(["available", "planned"].includes(c.status), c.name);
});

test("related entries reference existing components", () => {
  const names = new Set(registry.components.map((c) => c.name));
  for (const c of registry.components)
    for (const r of c.related ?? []) assert.ok(names.has(r), `${c.name} -> ${r}`);
});

test("docs list returns every component; filters work", () => {
  assert.equal(j("docs", "list").length, registry.components.length);
  assert.equal(j("docs", "list", "--status", "available").length, available.length);
  assert.equal(j("docs", "list", "--status", "planned").length, planned.length);
  for (const c of j("docs", "list", "--category", available[0].category)) assert.equal(c.category, available[0].category);
});

test("docs categories covers all components", () => {
  const cats = j("docs", "categories");
  assert.equal(Object.values(cats).flat().length, registry.components.length);
});

// Where each public export lives (validate follows `export * from` re-exports), so components defined
// outside src/components (Icon) or in a shared file (ThemeToggle in ThemeSwitcher.tsx) are found too.
const { exported, sources } = j("validate");
const srcPath = (name) => {
  const c = registry.components.find((x) => x.name === name);
  const own = sources[c?.import ?? name];
  return [own && join(root, own), join(root, "packages/core/src/components", `${name}.tsx`), join(root, "packages/core/src/components/ai", `${name}.tsx`), join(root, "packages/icons/src/icons", `${name}.tsx`)].find((f) => f && existsSync(f));
};

for (const c of available) {
  test(`lookup ${c.name}: values match registry`, () => {
    const r = j("docs", "lookup", c.name);
    assert.equal(r.name, c.name);
    assert.equal(r.metadata.status, "available");
    assert.equal(r.metadata.import, c.import);
    assert.equal(r.metadata.category, c.category);
    assert.equal(r.metadata.package, c.package ?? registry.package);
    assert.deepEqual(r.props, c.props);
    assert.equal(r.example, c.example ?? null);
    // case/spacing-insensitive
    assert.equal(j("docs", "lookup", c.name.toUpperCase()).name, c.name);
    assert.match(ok("docs", "lookup", c.name), new RegExp(`import \\{ ${c.import} \\} from`));
  });

  test(`${c.name}: source file and exports exist`, () => {
    assert.ok(srcPath(c.name), "tsx");
    for (const e of c.exports ?? [c.import]) assert.ok(exported.includes(e), e);
  });

  test(`${c.name}: documented props exist in component source`, () => {
    const src = readFileSync(srcPath(c.name), "utf8");
    // skip inherited-attribute pseudo-props (JSX.*) and dotted/compound entries
    for (const p of c.props.filter((p) => /^[A-Za-z]\w*$/.test(p.name) && p.name !== "parts")) {
      assert.match(src, new RegExp(`\\b${p.name}\\b`), `${c.name}.${p.name} not in source`);
    }
  });

  test(`${c.name}: prop defaults are consistent with types`, () => {
    for (const p of c.props) {
      assert.ok(p.name && p.type && p.description, `${c.name} prop incomplete`);
      if (p.default && /^"/.test(p.type) && !p.type.includes("boolean"))
        assert.ok(p.type.includes(p.default), `${c.name}.${p.name} default "${p.default}" not in type ${p.type}`);
    }
  });

  test(`search by name ranks ${c.name} first`, () => {
    assert.equal(j("docs", "search", c.name)[0].name, c.name);
  });
}

for (const c of planned) {
  test(`lookup ${c.name}: flagged as not implemented`, () => {
    assert.match(ok("docs", "lookup", c.name), /NOT IMPLEMENTED/);
    assert.equal(j("docs", "lookup", c.name).metadata.status, "planned");
  });
}

test("lookup unknown component fails with suggestion", () => {
  const r = run("docs", "lookup", "date");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Did you mean: DatePicker/);
  const r2 = run("docs", "lookup", "Button2x");
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /No component/);
  assert.equal(run("docs", "lookup").status, 1);
});

test("suggest maps tasks to the right components", () => {
  const top = (q, n = 3) => j("docs", "suggest", q).slice(0, n).map((x) => x.name);
  assert.ok(top("submit a form").includes("Button"));
  assert.ok(top("confirm dialog popup").includes("Modal"));
  assert.ok(top("show loading indicator").some((n) => ["Spinner", "Skeleton"].includes(n)));
  assert.ok(top("tabbed navigation").includes("Tabs"));
});

test("search with no match returns empty / message", () => {
  assert.deepEqual(j("docs", "search", "zzzqqq"), []);
  assert.match(ok("docs", "search", "zzzqqq"), /No matches/);
  assert.equal(run("docs", "search").status, 1);
});

test("unknown docs subcommand fails", () => assert.equal(run("docs", "nope").status, 1));

test("tokens: all --ds- prefixed, filterable, include dark scope", () => {
  const all = j("tokens");
  assert.ok(all.length > 0);
  for (const t of all) { assert.match(t.name, /^--ds-/); assert.ok(t.value); }
  const css = readFileSync(join(root, "packages/core/src/tokens/tokens.css"), "utf8");
  for (const t of all.filter((t) => t.scope === "default").slice(0, 20)) assert.ok(css.includes(t.name));
  const q = j("tokens", "indigo");
  assert.ok(q.length > 0 && q.length <= all.length);
  assert.deepEqual(j("tokens", "zzzqqq"), []);
  assert.ok(all.some((t) => t.scope === "dark"));
  assert.ok(all.every((t) => t.group && t.group !== "ds"), "group should be e.g. indigo, not ds");
});
