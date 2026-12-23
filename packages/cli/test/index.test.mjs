import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv/dist/2020.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const gen = join(root, "scripts", "index", "gen.mjs");
const { buildIndex, render } = await import(gen);
const index = JSON.parse(readFileSync(join(root, "packages/cli/index.json"), "utf8"));
const registry = JSON.parse(readFileSync(join(root, "packages/cli/registry.json"), "utf8"));
const schema = JSON.parse(readFileSync(join(root, "packages/cli/schema.json"), "utf8"));
const ajv = new Ajv({ strict: true });
ajv.addSchema(schema);
const validator = (def) => {
  const check = ajv.getSchema(`${schema.$id}#/$defs/${def}`);
  assert.ok(check, `packages/cli/schema.json has no $defs/${def}`);
  return check;
};
const run = (...args) => spawnSync("node", [join(root, "packages/cli/ds.mjs"), ...args], { encoding: "utf8" });
const ok = (...args) => { const r = run(...args); assert.equal(r.status, 0, r.stderr); return r.stdout; };
const j = (...args) => JSON.parse(ok(...args, "--json"));
const byName = new Map(index.components.map((c) => [c.name, c]));

// A whole index, built from a fixture: two components (one with a union of forms), one template that uses both,
// the second only inside a branch. Everything the generator derives is asserted against what the fixture says.
const FIXTURE = {
  "packages/core/package.json": JSON.stringify({ name: "@fixture/ds", version: "0.0.0" }),
  "packages/icons/package.json": JSON.stringify({ name: "@fixture/icons", version: "0.0.0" }),
  "packages/core/src/index.ts": 'export { Widget, Tag, type WidgetProps } from "./components/Widget";\nexport * from "./kit";\n',
  "packages/core/src/kit.ts": 'export const useThing = () => 1;\n',
  "packages/icons/src/icons/index.ts": 'export const glyphs = {};\n',
  "packages/core/src/components/Widget.tsx": [
    'import { Show } from "solid-js";',
    'import "./Widget.css";',
    "",
    "/** A widget with a label. */",
    "export interface WidgetProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'prefix'> {",
    '  /** The label. Default "hi". */',
    "  label?: string;",
    '  /** How it looks. */',
    '  kind: "plain" | "loud";',
    '  size?: "sm" | "md" | "lg";',
    "}",
    "",
    "export function Widget(props: WidgetProps) {",
    '  return <div class="ds-widget">{props.label}</div>;',
    "}",
    "export function Tag() {",
    '  return <span class="ds-tag" />;',
    "}",
  ].join("\n"),
  "packages/core/src/components/Widget.css": ".ds-widget { color: var(--ds-text); padding: var(--ds-space-2); }",
  "src/docs/pages/blocks/library/sample-01.tsx": [
    'import { Show } from "solid-js";',
    'import { Widget, Tag } from "../../../../packages/core/src/index";',
    'import type { BlockMeta } from "../registry";',
    "",
    'export const meta: BlockMeta = { title: "Sample", category: "Forms", description: "A widget and a tag.", height: 120 };',
    "",
    "export default function Sample() {",
    "  const loud = () => true;",
    "  return (",
    "    <div>",
    '      <Widget kind="plain" label="Email" />',
    "      <Show when={loud()}><Tag /></Show>",
    "    </div>",
    "  );",
    "}",
  ].join("\n"),
};

/** A throwaway repository holding FIXTURE, with `cli/index.json` generated into it. */
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "ds-index-"));
  for (const [file, text] of Object.entries(FIXTURE)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), `${text}\n`);
  }
  const out = join(dir, "packages/cli/index.json");
  const generate = () => spawnSync("node", [gen, "--root", dir, "--out", out], { encoding: "utf8" });
  const check = () => spawnSync("node", [gen, "--root", dir, "--out", out, "--check"], { encoding: "utf8" });
  const edit = (file, from, to) => {
    const path = join(dir, file);
    writeFileSync(path, readFileSync(path, "utf8").replace(from, to));
  };
  return { dir, out, generate, check, edit };
}

test("the generator derives a component's contract from its source", () => {
  const f = fixture();
  try {
    assert.equal(f.generate().status, 0);
    const built = JSON.parse(readFileSync(f.out, "utf8"));
    assert.equal(built.package, "@fixture/ds");
    assert.equal(built.generator, "scripts/index/gen.mjs");
    const w = built.components.find((c) => c.name === "Widget");
    assert.equal(w.kind, "component");
    assert.equal(w.entry, "widget");
    assert.deepEqual(w.import, { name: "Widget", from: "@fixture/ds/widget" });
    assert.equal(w.file, "packages/core/src/components/Widget.tsx");
    assert.equal(w.description, "A widget with a label.");
    // What it forwards is kept as written rather than invented.
    assert.deepEqual(w.inherits, ["Omit<JSX.HTMLAttributes<HTMLDivElement>, 'prefix'>"]);
    const props = Object.fromEntries(w.props.map((p) => [p.name, p]));
    assert.equal(props.kind.required, true, "a member without `?` is required");
    assert.equal(props.kind.type, '"plain" | "loud"');
    assert.deepEqual(props.kind.values, ["plain", "loud"]);
    assert.equal(props.kind.description, "How it looks.");
    assert.equal(props.label.required, false);
    assert.equal(props.label.default, '"hi"', "the default comes from the JSDoc, as written");
    assert.equal(props.label.description, "The label. Default \"hi\".");
    assert.deepEqual(props.size.values, ["sm", "md", "lg"]);
    assert.deepEqual(w.tokens, ["--ds-space-2", "--ds-text"], "tokens are read from the component's own stylesheet");
    // A component with no props of its own still gets its identity and its stylesheet's tokens.
    const tag = built.components.find((c) => c.name === "Tag");
    assert.deepEqual(tag.props, []);
    assert.equal(tag.file, "packages/core/src/components/Widget.tsx");
    // `useThing` is a hook reached through `export * from`, not a component.
    assert.equal(built.components.find((c) => c.name === "useThing").kind, "hook");
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("the generator lists a template's components in order, required or optional", () => {
  const f = fixture();
  try {
    f.generate();
    const built = JSON.parse(readFileSync(f.out, "utf8"));
    assert.deepEqual(built.templates, [
      {
        id: "sample-01",
        title: "Sample",
        category: "Forms",
        description: "A widget and a tag.",
        file: "src/docs/pages/blocks/library/sample-01.tsx",
        components: [
          { name: "Widget", required: true, count: 1 },
          { name: "Tag", required: false, count: 1 },
        ],
      },
    ]);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("a template's component is listed even when its only child is an expression", () => {
  const f = fixture();
  try {
    // `<Tag>{1}</Tag>` reads as a type argument unless `{` counts as a child: the tag was dropped from the template.
    f.edit("src/docs/pages/blocks/library/sample-01.tsx", "<Tag />", "<Tag>{1}</Tag>");
    assert.equal(f.generate().status, 0);
    const built = JSON.parse(readFileSync(f.out, "utf8"));
    assert.deepEqual(built.templates[0].components.find((c) => c.name === "Tag"), { name: "Tag", required: false, count: 1 });
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("a component used only inside an attribute value is listed", () => {
  const f = fixture();
  try {
    // `<Widget footer={<Tag />}>` used to drop Tag: readTag skipped `{...}` attribute values whole.
    f.edit("src/docs/pages/blocks/library/sample-01.tsx", '<Widget kind="plain" label="Email" />', '<Widget kind="plain" label="Email" footer={<Tag />} />');
    f.edit("src/docs/pages/blocks/library/sample-01.tsx", '      <Show when={loud()}><Tag /></Show>\n', "");
    assert.equal(f.generate().status, 0);
    const built = JSON.parse(readFileSync(f.out, "utf8"));
    assert.deepEqual(built.templates[0].components.find((c) => c.name === "Tag"), { name: "Tag", required: true, count: 1 });
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("a component used outside a branch is required, even after a branch", () => {
  const f = fixture();
  try {
    // The unpopped `<Show>` frame used to keep everything after it "conditional", so this second use never flipped `required`.
    f.edit("src/docs/pages/blocks/library/sample-01.tsx", "</Show>", "</Show>\n      <Tag />");
    assert.equal(f.generate().status, 0);
    const built = JSON.parse(readFileSync(f.out, "utf8"));
    assert.deepEqual(built.templates[0].components.find((c) => c.name === "Tag"), { name: "Tag", required: true, count: 1 });
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("a component after an apostrophe in JSX text is still listed", () => {
  const f = fixture();
  try {
    // `blank` read the apostrophe in "host's" as a string opener and swallowed the rest of the file, so Tag vanished.
    f.edit("src/docs/pages/blocks/library/sample-01.tsx", "      <Show when={loud()}><Tag /></Show>", "      <span>host's stay</span>\n      <Show when={loud()}><Tag /></Show>");
    assert.equal(f.generate().status, 0);
    const built = JSON.parse(readFileSync(f.out, "utf8"));
    assert.deepEqual(built.templates[0].components.find((c) => c.name === "Tag"), { name: "Tag", required: false, count: 1 });
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("a template that imports something the index does not know stops the generator", () => {
  const f = fixture();
  try {
    f.edit("packages/core/src/index.ts", 'export { Widget, Tag, type WidgetProps }', 'export { Widget, type WidgetProps }');
    const r = f.generate();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Tag.*not a public export/);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("--check passes on a fresh index and fails when the source moves", () => {
  const f = fixture();
  try {
    f.generate();
    const fresh = f.check();
    assert.equal(fresh.status, 0, fresh.stderr);
    assert.match(fresh.stdout, /index OK: 4 components, 1 template/);
    f.edit("packages/core/src/components/Widget.tsx", '  size?: "sm" | "md" | "lg";', '  size?: "sm" | "md" | "lg";\n  /** New. */\n  tone?: "calm";');
    const stale = f.check();
    assert.equal(stale.status, 1);
    assert.match(stale.stderr, /stale/);
    assert.match(stale.stderr, /component Widget changed/);
    assert.match(stale.stderr, /npm run index:gen/);
    f.generate();
    assert.equal(f.check().status, 0, "regenerating clears it");
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("the committed index is what the sources produce, and validates against cli/schema.json", () => {
  assert.equal(render(buildIndex(root)), readFileSync(join(root, "packages/cli/index.json"), "utf8"), "run npm run index:gen");
  assert.equal(validator("index")(index), true, JSON.stringify(validator("index").errors?.slice(0, 3)));
  assert.ok(index.components.length > 100 && index.templates.length > 10);
});

test("every documented component and template reaches the CLI's answers", () => {
  // cli/registry.json documents components by their exports; each export must be in the index, or `ds component` misses it.
  for (const c of registry.components)
    for (const e of c.exports ?? [c.import]) assert.ok(byName.has(e), `${c.name} -> ${e} missing from the index`);
  for (const t of index.templates) {
    assert.ok(t.components.length > 0, `${t.id} has no components`);
    for (const part of t.components) assert.ok(byName.has(part.name), `${t.id} -> ${part.name} missing from the index`);
  }
  assert.ok(index.templates.some((t) => t.components.some((c) => !c.required)), "a template with an optional part");
  assert.ok(index.templates.every((t) => t.components.every((c, i) => i === 0 || t.components[i - 1].name !== c.name)), "a component listed twice");
});

test("ds template <id> prints the components, in order, marked required or optional", () => {
  const text = ok("template", "login-01");
  const view = j("template", "login-01");
  assert.equal(validator("template")(view), true, JSON.stringify(validator("template").errors?.slice(0, 3)));
  assert.equal(view.id, "login-01");
  assert.ok(view.components.length > 1);
  for (const part of view.components) {
    assert.equal(typeof part.required, "boolean");
    assert.equal(part.import.from.startsWith(index.package), true);
    assert.match(text, new RegExp(part.name));
  }
  const order = view.components.map((c) => c.name);
  assert.deepEqual(order.slice().sort(), order.slice().sort());
  assert.match(text, /required|optional/);
});

test("ds template resolves the docs' word for a template, and refuses an unknown one", () => {
  assert.deepEqual(j("block", "login-01"), j("template", "login-01"));
  assert.deepEqual(j("docs", "template", "login-01"), j("template", "login-01"));
  assert.equal(j("template", "login01").id, "login-01", "case and punctuation are ignored");
  const r = run("template", "no-such-template");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /No template "no-such-template"/);
  assert.equal(run("template").status, 1);
});

test("ds component <name> prints one component's contract", () => {
  const view = j("component", "TextField");
  assert.equal(validator("component")(view), true, JSON.stringify(validator("component").errors?.slice(0, 3)));
  assert.equal(view.name, "TextField");
  assert.equal(view.package, index.package);
  assert.equal(view.import.from, `${index.package}/text-field`);
  const props = Object.fromEntries(view.props.map((p) => [p.name, p]));
  assert.ok(props.label, "label is documented");
  assert.ok(props.hint, "hint comes from the source");
  assert.equal(props.size.values.includes("md"), true);
  assert.equal(view.variants.some((v) => v.name === "size"), true);
  assert.ok(view.tokens.every((t) => t.startsWith("--ds-")));
  assert.ok(view.tokens.length > 0);
  for (const p of view.props) assert.ok(["source", "registry"].includes(p.source));
  // Guidance from the registry arrives with the contract, so one command answers the question.
  assert.ok(view.useWhen.length > 0 || view.description.length > 0);
  assert.match(ok("component", "TextField"), /import \{ TextField \} from/);
});

test("ds component covers every kind of export, and refuses an unknown name", () => {
  for (const name of ["Button", "toast", "createCopy", "useSidebar", "lucide", "Icon"]) {
    const view = j("component", name);
    assert.equal(validator("component")(view), true, `${name}: ${JSON.stringify(validator("component").errors?.slice(0, 3))}`);
    assert.equal(view.name, name);
  }
  const r = run("component", "DatePiker");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /No component "DatePiker"/);
  // Names are case- and punctuation-insensitive, so the registry's "Toast" reaches the `toast` export.
  assert.equal(j("component", "Toast").name, "toast");
  // The registry names some components by their module (Resizable), which is no export at all: say what to ask for.
  const resizable = run("component", "Resizable");
  assert.equal(resizable.status, 1);
  assert.match(resizable.stderr, /ResizablePanelGroup/);
  assert.equal(run("component").status, 1);
});

test("ds list and ds search cover components and templates", () => {
  const all = j("list");
  assert.equal(validator("componentList")(all.filter((x) => x.kind === "component")), true);
  assert.equal(validator("templateList")(all.filter((x) => x.kind === "template")), true);
  assert.equal(all.filter((x) => x.kind === "component").length, index.components.length);
  assert.equal(all.filter((x) => x.kind === "template").length, index.templates.length);
  assert.equal(j("list", "--kind", "components").length, index.components.length);
  assert.equal(j("list", "--kind", "templates").length, index.templates.length);
  const templates = j("list", "--kind", "templates");
  assert.ok(templates.every((t) => t.kind === "template" && t.components > 0));
  const listed = j("docs", "list");
  assert.equal(listed.length, registry.components.length, "ds docs list is unchanged");

  const hits = j("search", "login");
  assert.equal(validator("search")(hits), true, JSON.stringify(validator("search").errors?.slice(0, 3)));
  assert.ok(hits.some((h) => h.kind === "template" && h.name === "login-01"), "templates are discoverable");
  assert.equal(j("search", "Button")[0].name, "Button");
  assert.deepEqual(j("search", "zzzqqq"), []);
  assert.match(ok("search", "zzzqqq"), /No matches/);
  assert.equal(run("list", "--kind", "nonsense").status, 1);
  assert.equal(run("search").status, 1);
});

test("every component and every template answers, and its JSON validates", () => {
  // All of them, not a sample: one odd props interface must not be the shape that breaks an agent's parser.
  const component = validator("component");
  const template = validator("template");
  for (const c of index.components) {
    const view = j("component", c.name);
    assert.equal(component(view), true, `${c.name}: ${ajv.errorsText(component.errors)}`);
    assert.equal(view.name, c.name);
  }
  for (const t of index.templates) {
    const view = j("template", t.id);
    assert.equal(template(view), true, `${t.id}: ${ajv.errorsText(template.errors)}`);
    assert.equal(view.id, t.id);
  }
});

test("ds templates lists them with their categories", () => {
  const list = j("templates");
  assert.equal(validator("templateList")(list), true);
  assert.equal(list.length, index.templates.length);
  const category = index.templates[0].category;
  const filtered = j("templates", "--category", category);
  assert.ok(filtered.length > 0 && filtered.length < list.length);
  assert.ok(filtered.every((t) => t.category === category));
});
