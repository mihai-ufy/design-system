#!/usr/bin/env node
// Design-system CLI for agents: find which component to use, and how.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, sep } from "node:path";
import { parseArgs } from "node:util";
import { createRequire } from "node:module";

const root = dirname(fileURLToPath(import.meta.url)); // the CLI package directory: ds.mjs, registry.json, index.json
const registryFile = join(root, "registry.json");
// Tokens come from the core package (a dependency of the CLI): its built lib/ when installed, its src/ in a clone.
let tokensFile;
try {
  tokensFile = join(dirname(createRequire(import.meta.url).resolve("@neaguio/design-system/package.json")), "lib/tokens/tokens.css");
} catch { /* not installed: fall through to the workspace paths below */ }
if (!tokensFile || !existsSync(tokensFile)) tokensFile = [join(root, "../core/lib/tokens/tokens.css"), join(root, "../core/src/tokens/tokens.css")].find(existsSync);
const registry = JSON.parse(readFileSync(registryFile, "utf8"));
// The generated index (scripts/index/gen.mjs, committed, `npm run check:index` keeps it in step with the sources): the
// contract of every public export and the components every template is built from. Reading it, not the sources, is
// what lets the published package answer the same questions as a clone.
const indexFile = join(root, "index.json");
const index = indexFile ? JSON.parse(readFileSync(indexFile, "utf8")) : { components: [], templates: [] };
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const BANNER = `
 ###### ##### ######      ###### ##      ##
 ##     ##    ##          ##     ##      ##
 ###### ####  ######      ##     ##      ##
 ##  ## ##        ##  ##  ##     ##      ##
 ######  ##### ######      ###### ####### ##
`;

const HELP = `Usage: ds [options] <command>

Design system tooling for agents. Add --json to any command for machine output.

Options:
  -V, --version
  -h, --help
  --json                          JSON output

Commands:
  template <id>                   the components a template is built from, required or optional
  templates [--category c]        every template
  component <Component>           its contract: import, props (type, required, description), variants, tokens
  list [--kind components|templates|all]
                                  everything the index knows, by name
  search <query...>               components and templates, ranked
  docs list [--category c] [--status available|planned]
  docs lookup <Component>         props, usage guidance, example
  docs search <query...>          ranked search by name/keywords/use cases
  docs suggest <task description> which components to use for a page/task
  docs categories
  docs template|templates|component|list|search   the same commands, under docs
  tokens [query]                  design tokens (CSS variables)
  validate                        check registry and index against src/ (repo only)

A template is one of the composed examples in the docs (a "block"): "ds template login-01" lists the components
it is built from, "ds component TextField" gives one component's contract. Both take --json, as does everything
else. The index behind them is generated from source (npm run index:gen) and committed.
`;

const json = (o) => console.log(JSON.stringify(o, null, 2));
/** A description trimmed to one line of terminal output, with an ellipsis when it was cut. */
const snippet = (text, width) => (text.length > width ? `${text.slice(0, width - 1).trimEnd()}…` : text);
const fail = (m) => { console.error(m); process.exit(1); };
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const words = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
const STOP = new Set(["the", "to", "of", "and", "for", "a", "an", "in", "on", "with", "page", "need", "want", "that", "is", "be", "use", "user", "users"]);

const meta = (c) => ({
  name: c.name, status: c.status, kind: "component", category: c.category,
  import: c.import ?? null, package: c.package ?? registry.package, description: c.description,
});

/** Export names a registry entry owns: `exports` when listed, else its `import`. */
const exportsOf = (c) => c.exports ?? (c.import ? [c.import] : []);

function find(name) {
  const n = norm(name);
  return registry.components.find((c) => norm(c.name) === n);
}

function score(c, terms, phrase) {
  let s = 0;
  const name = c.name.toLowerCase();
  if (phrase && name.includes(phrase)) s += 10;
  if (name === phrase) s += 20;
  const hay = {
    kw: (c.keywords ?? []).join(" ").toLowerCase(),
    use: (c.useWhen ?? []).join(" ").toLowerCase(),
    desc: c.description.toLowerCase(),
    cat: c.category,
    avoid: (c.avoidWhen ?? []).join(" ").toLowerCase(),
  };
  for (const t of terms) {
    if (name === t) s += 8; else if (name.includes(t)) s += 5;
    if (hay.kw.includes(t)) s += 4;
    if (hay.use.includes(t)) s += 3;
    if (hay.desc.includes(t)) s += 2;
    if (hay.cat.includes(t)) s += 1;
    if (hay.avoid.includes(t)) s -= 1;
  }
  if (c.status === "available" && s > 0) s += 0.5;
  return s;
}

function rank(query) {
  const terms = words(query).filter((w) => !STOP.has(w));
  const phrase = query.toLowerCase().trim();
  return registry.components
    .map((c) => ({ c, s: score(c, terms, phrase) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.c.name.localeCompare(b.c.name));
}

function line(c) {
  return `${c.name.padEnd(12)} ${c.status === "available" ? "      " : "[plan]"} ${c.category.padEnd(13)} ${c.description}`;
}

function tokens() {
  const css = readFileSync(tokensFile, "utf8");
  const out = [];
  for (const block of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (!block[2].includes("--ds-")) continue;
    const scope = block[1].includes("dark") ? "dark" : "default";
    for (const m of block[2].matchAll(/(--ds-[\w-]+)\s*:\s*([^;]+);/g)) {
      const name = m[1], group = name.split("-")[3];
      out.push({ name, value: m[2].trim(), scope, group });
    }
  }
  return out;
}

/**
 * Value exports of a module (default src/index.ts) mapped to the file that re-exports them, following
 * `export * from "./x"` into ./x.ts(x) or ./x/index.ts(x). Type-only exports are skipped.
 */
function publicExports(file = join(root, "../core/src/index.ts"), out = new Map()) {
  const src = readFileSync(file, "utf8");
  const resolve = (spec) => {
    const base = join(dirname(file), spec);
    // A directory import (`export * from "./icons"`) resolves to its index file.
    return [base + ".ts", base + ".tsx", join(base, "index.ts"), join(base, "index.tsx")].find(existsSync);
  };
  for (const m of src.matchAll(/export\s*\{\s*([^}]*?)\s*(?:,\s*type[^}]*)?\}\s*from\s*"([^"]+)"/g)) {
    const from = m[2].startsWith(".") ? resolve(m[2]) ?? file : file;
    for (const x of m[1].split(",").map((x) => x.trim()).filter((x) => x && !x.startsWith("type "))) out.set(x.split(/\s+as\s+/).pop(), from);
  }
  for (const m of src.matchAll(/export\s*\*\s*from\s*"(\.[^"]+)"/g)) {
    const next = resolve(m[1]);
    if (next) publicExports(next, out);
  }
  return out;
}

function validate() {
  const sources = publicExports();
  // The registry also documents the icons package's exports.
  publicExports(join(root, "../icons/src/icons/index.ts"), sources);
  const exported = [...sources.keys()];
  const errors = [];
  const owner = new Map(registry.components.flatMap((c) => exportsOf(c).map((e) => [e, c])));
  for (const e of exported) {
    const c = owner.get(e);
    if (!c) errors.push(`export ${e} missing from registry`);
    else if (c.status !== "available") errors.push(`${e} is exported but status is "${c.status}"`);
  }
  for (const c of registry.components.filter((c) => c.status === "available")) {
    for (const e of exportsOf(c)) if (!sources.has(e)) errors.push(`${c.name} marked available but ${e} not exported`);
    if (!c.props) errors.push(`${c.name} has no props documented`);
  }
  // The generated index answers `ds component` and `ds template`: it must know every export, and every template's
  // parts must be exports too. Both drift when src/ changes without `npm run index:gen`.
  const indexed = new Set(index.components.map((c) => c.name));
  for (const e of exported) if (index.components.length && !indexed.has(e)) errors.push(`export ${e} missing from index.json (run npm run index:gen)`);
  for (const t of index.templates)
    for (const part of t.components) if (!indexed.has(part.name)) errors.push(`template ${t.id} uses ${part.name}, which is not an export`);
  return {
    ok: !errors.length,
    exported,
    sources: Object.fromEntries([...sources].map(([k, f]) => [k, relative(join(root, "..", ".."), f).split(sep).join("/")])),
    index: { components: index.components.length, templates: index.templates.length, file: indexFile ? indexFile.slice(root.length + 1) : null },
    errors,
  };
}

/** registry.json's guidance, by the export name it documents (`exports`, else `import`). */
const guidance = new Map(registry.components.flatMap((c) => exportsOf(c).map((e) => [e, c])));
const same = (a, b) => norm(String(a)) === norm(String(b));
const indexed = (name) => index.components.find((c) => same(c.name, name));
const templateOf = (id) => index.templates.find((t) => same(t.id, id));
const generated = () => { if (!indexFile) fail("This command reads the generated index; run it in a clone of the repository (npm run index:gen)."); };

/**
 * One component's contract: what the index read from its source (props, tokens, what it forwards) with the registry's
 * guidance around it. A prop the registry documents but the source does not declare is a native attribute the
 * component forwards, and it is marked `source: "registry"` rather than dropped: an agent needs to know `class` works.
 */
function contract(name) {
  generated();
  const c = indexed(name);
  if (!c) return null;
  const doc = guidance.get(c.name);
  const props = c.props.map((p) => {
    const known = (doc?.props ?? []).find((x) => same(x.name, p.name));
    return {
      name: p.name,
      type: p.type,
      required: p.required,
      ...((p.default ?? known?.default) ? { default: p.default ?? known.default } : {}),
      ...(p.values ? { values: p.values } : {}),
      ...(p.note ? { note: p.note } : {}),
      description: p.description ?? known?.description ?? "",
      source: "source",
    };
  });
  for (const p of doc?.props ?? [])
    if (!props.some((x) => same(x.name, p.name))) props.push({ ...p, required: !!p.required, source: "registry" });
  return {
    name: c.name,
    kind: c.kind,
    package: c.package ?? index.package,
    entry: c.entry,
    import: c.import,
    file: c.file,
    description: c.description ?? doc?.description ?? "",
    category: doc?.category ?? null,
    inherits: c.inherits,
    props,
    variants: props.filter((p) => p.values?.length).map((p) => ({ name: p.name, values: p.values })),
    tokens: c.tokens,
    useWhen: doc?.useWhen ?? [],
    avoidWhen: doc?.avoidWhen ?? [],
    related: doc?.related ?? [],
    example: doc?.example ?? null,
  };
}

/** One template: its components in the order it first uses them, each with its import, so a name can be looked up. */
function view(id) {
  generated();
  const t = templateOf(id);
  if (!t) return null;
  return {
    id: t.id,
    title: t.title,
    category: t.category,
    description: t.description,
    package: index.package,
    file: t.file,
    components: t.components.map((x) => {
      const c = index.components.find((y) => y.name === x.name);
      return { name: x.name, required: x.required, count: x.count, kind: c?.kind ?? "component", import: c?.import ?? { name: x.name, from: index.package } };
    }),
  };
}

const asComponent = (c) => ({ kind: "component", name: c.name, category: guidance.get(c.name)?.category ?? null, description: c.description ?? guidance.get(c.name)?.description ?? "", entry: c.entry, import: c.import });
const asTemplate = (t) => ({ kind: "template", name: t.id, title: t.title, category: t.category, description: t.description, components: t.components.length });

/** Every name the index knows, for `ds list`: components and templates, so an agent can find the right one first. */
function entries(kind = "all") {
  generated();
  const out = [];
  if (kind === "all" || kind === "components") out.push(...index.components.map(asComponent));
  if (kind === "all" || kind === "templates") out.push(...index.templates.map(asTemplate));
  return out.sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "component" ? -1 : 1));
}

/** Ranked search over both kinds: a component by name, keywords and description, a template by id, title and parts. */
function ranked(query) {
  generated();
  const terms = words(query).filter((w) => !STOP.has(w));
  const phrase = query.toLowerCase().trim();
  const hits = [];
  for (const c of index.components) {
    const doc = guidance.get(c.name);
    const name = c.name.toLowerCase();
    const hay = {
      kw: [...(doc?.keywords ?? []), ...(doc?.useWhen ?? [])].join(" ").toLowerCase(),
      desc: `${c.description ?? ""} ${doc?.description ?? ""}`.toLowerCase(),
      cat: (doc?.category ?? "").toLowerCase(),
    };
    let s = 0;
    if (phrase && name.includes(phrase)) s += 10;
    if (name === phrase) s += 20;
    for (const t of terms) {
      if (name === t) s += 8; else if (name.includes(t)) s += 5;
      if (hay.kw.includes(t)) s += 4;
      if (hay.desc.includes(t)) s += 2;
      if (hay.cat.includes(t)) s += 1;
    }
    if (s > 0) hits.push({ ...asComponent(c), score: s });
  }
  for (const t of index.templates) {
    const name = t.id.toLowerCase();
    const hay = {
      desc: `${t.title} ${t.description}`.toLowerCase(),
      parts: t.components.map((x) => x.name.toLowerCase()).join(" "),
      cat: t.category.toLowerCase(),
    };
    let s = 0;
    if (phrase && (name.includes(phrase) || hay.desc.includes(phrase))) s += 10;
    if (name === phrase) s += 20;
    for (const term of terms) {
      if (name === term) s += 8; else if (name.includes(term) || hay.desc.includes(term)) s += 5;
      if (hay.parts.includes(term)) s += 4;
      if (hay.cat.includes(term)) s += 1;
    }
    if (s > 0) hits.push({ ...asTemplate(t), score: s });
  }
  return hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

const suggestions = (q) => {
  const near = ranked(q).slice(0, 3).map((x) => x.name);
  return near.length ? ` Did you mean: ${near.join(", ")}?` : "";
};

/** `ds template <id>` — a template's parts, in order, required or optional. */
function templateCommand(args) {
  const id = args.join(" ");
  if (!id) fail("Usage: ds template <id> [--json]");
  const t = view(id);
  if (!t) fail(`No template "${id}".${suggestions(id)} Try: ds templates`);
  if (opt.json) return json(t);
  console.log(`${t.id} — ${t.title} (${t.category})`);
  console.log(t.description);
  console.log(`\n${t.components.length} components, in the order the template uses them:`);
  t.components.forEach((c, i) => console.log(`  ${String(i + 1).padStart(2)}. ${c.name.padEnd(18)} ${c.required ? "required" : "optional"}  ${"×" + c.count}  ${c.import.from}`));
  const optional = t.components.filter((c) => !c.required);
  if (optional.length)
    console.log(`\nOptional: ${optional.map((c) => c.name).join(", ")} — ${optional.length === 1 ? "it renders" : "they render"} only in a branch, so the template works without ${optional.length === 1 ? "it" : "them"}.`);
  console.log(`\nOne component's contract: ds component <name>`);
}

/** `ds templates [--category c]` — every template. */
function templatesCommand() {
  const list = entries("templates").filter((t) => !opt.category || t.category === opt.category);
  if (opt.json) return json(list);
  if (!list.length) return console.log(`No templates${opt.category ? ` in category "${opt.category}"` : ""}. Try: ds templates`);
  for (const t of list) console.log(`${t.name.padEnd(10)} ${t.category.padEnd(14)} ${String(t.components).padStart(2)} ${t.components === 1 ? "part " : "parts"} ${t.title} — ${t.description}`);
  console.log(`\nOne template's parts: ds template <id>`);
}

/** `ds component <name>` — one component's contract. */
function componentCommand(args) {
  const name = args.join(" ");
  if (!name) fail("Usage: ds component <Component> [--json]");
  const c = contract(name);
  if (!c) {
    const doc = registry.components.find((x) => same(x.name, name));
    const near = doc ? exportsOf(doc).join(", ") : "";
    fail(`No component "${name}".${near ? ` It is documented as ${near}; try one of those.` : `${suggestions(name)} Try: ds search <query>`}`);
  }
  if (opt.json) return json(c);
  console.log(`${c.name} (${c.kind}${c.category ? `, ${c.category}` : ""})`);
  if (c.description) console.log(c.description);
  console.log(`\nimport { ${c.import.name} } from "${c.import.from}";`);
  if (c.inherits.length) console.log(`Forwards: ${c.inherits.join(", ")}`);
  if (!c.props.length) console.log("\nProps: none of its own.");
  else {
    console.log(`\nProps (${c.props.length}, * required):`);
    for (const p of c.props) {
      console.log(`  ${p.name}${p.required ? " *" : ""}: ${p.type}${p.default ? ` = ${p.default}` : ""}${p.source === "registry" ? "  (forwarded)" : ""}`);
      if (p.description) console.log(`      ${p.description}`);
      if (p.note) console.log(`      Note: ${p.note}`);
    }
  }
  if (c.variants.length) console.log(`\nVariants: ${c.variants.map((v) => `${v.name}=${v.values.join("|")}`).join("; ")}`);
  if (c.tokens.length) console.log(`\nTokens (${c.tokens.length}): ${c.tokens.join(", ")}`);
  if (c.useWhen.length) console.log(`\nUse when:\n${c.useWhen.map((x) => "  - " + x).join("\n")}`);
  if (c.avoidWhen.length) console.log(`\nAvoid when:\n${c.avoidWhen.map((x) => "  - " + x).join("\n")}`);
  if (c.example) console.log(`\nExample:\n  ${c.example}`);
  if (c.related.length) console.log(`\nRelated: ${c.related.join(", ")}`);
}

/** `ds list [--kind components|templates|all]` */
function listCommand(args) {
  const kind = opt.kind ?? "all";
  if (!["all", "components", "templates"].includes(kind)) fail(`--kind must be all, components or templates (got "${kind}")`);
  const list = entries(kind).filter((e) => !opt.category || e.category === opt.category);
  if (opt.json) return json(list);
  if (!list.length) return console.log("Nothing matched. Try: ds list");
  for (const e of list) {
    const head = e.kind === "template" ? `template ${e.name}` : `${e.name.padEnd(20)} ${String(e.entry ?? "-").padEnd(20)}`;
    console.log(`${head.padEnd(30)} ${(e.category ?? "-").padEnd(14)} ${snippet(e.description, 70)}`);
  }
  console.log(`\n${list.length} entries. Look one up: ds template <id> | ds component <name>`);
}

/** `ds search <query>` — components and templates, ranked. */
function searchCommand(args) {
  const q = args.join(" ");
  if (!q) fail("Usage: ds search <query> [--json]");
  const hits = ranked(q).slice(0, 10);
  if (opt.json) return json(hits);
  if (!hits.length) return console.log("No matches. Try: ds list");
  for (const h of hits) console.log(`${h.kind === "template" ? "template" : "component"} ${h.name.padEnd(20)} ${(h.category ?? "-").padEnd(14)} ${snippet(h.description, 60)}`);
}

const COMMANDS = {
  template: templateCommand, block: templateCommand,
  templates: templatesCommand, blocks: templatesCommand,
  component: componentCommand,
  list: listCommand,
  search: searchCommand,
};

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    json: { type: "boolean" }, help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "V" },
    category: { type: "string" }, status: { type: "string" }, kind: { type: "string" },
  },
});

const [cmd, sub, ...rest] = positionals;
if (opt.version) { console.log(pkg.version); process.exit(0); }
if (opt.help || !cmd || cmd === "help") {
  if (process.stdout.isTTY && !opt.json) console.log(BANNER);
  console.log(HELP); process.exit(0);
}

if (cmd === "tokens") {
  const q = [sub, ...rest].filter(Boolean).join(" ").toLowerCase();
  const list = tokens().filter((t) => !q || `${t.name} ${t.value} ${t.group}`.toLowerCase().includes(q));
  if (opt.json) json(list); else list.forEach((t) => console.log(`${t.name.padEnd(24)} ${t.value}${t.scope === "dark" ? "  (dark)" : ""}`));
} else if (cmd === "validate") {
  if (!existsSync(join(root, "../core/src/index.ts"))) fail("ds validate checks the design-system source; run it in a clone of the repository.");
  const r = validate();
  if (opt.json) json(r); else console.log(r.ok ? "registry OK" : r.errors.join("\n"));
  process.exit(r.ok ? 0 : 1);
} else if (COMMANDS[cmd]) {
  COMMANDS[cmd]([sub, ...rest].filter(Boolean));
} else if (cmd === "docs") {
  if (sub === "list") {
    const list = registry.components.filter((c) =>
      (!opt.category || c.category === opt.category) && (!opt.status || c.status === opt.status));
    if (opt.json) json(list.map(meta)); else list.forEach((c) => console.log(line(c)));
  } else if (sub === "categories") {
    const cats = {};
    for (const c of registry.components) (cats[c.category] ??= []).push(c.name);
    if (opt.json) json(cats); else for (const [k, v] of Object.entries(cats)) console.log(`${k.padEnd(14)} ${v.join(", ")}`);
  } else if (sub === "lookup") {
    const q = rest.join(" ");
    if (!q) fail("Usage: ds docs lookup <Component> [--json]");
    const c = find(q);
    if (!c) {
      const near = rank(q).slice(0, 3).map((x) => x.c.name);
      fail(`No component "${q}".${near.length ? ` Did you mean: ${near.join(", ")}?` : ""} Try: ds docs search <query>`);
    }
    if (opt.json) {
      json({
        name: c.name, metadata: meta(c), useWhen: c.useWhen ?? [], avoidWhen: c.avoidWhen ?? [],
        props: c.props ?? [], example: c.example ?? null, related: c.related ?? [],
      });
    } else {
      console.log(`${c.name} (${c.status}, ${c.category})\n${c.description}`);
      if (c.import) console.log(`\nimport { ${c.import} } from "${c.package ?? registry.package}";`);
      if (c.status === "planned") console.log("\nNOT IMPLEMENTED YET: do not import. Compose from native elements + tokens or use a related component.");
      if (c.useWhen) console.log(`\nUse when:\n${c.useWhen.map((x) => "  - " + x).join("\n")}`);
      if (c.avoidWhen) console.log(`Avoid when:\n${c.avoidWhen.map((x) => "  - " + x).join("\n")}`);
      if (c.props) console.log(`\nProps:\n${c.props.map((p) => `  ${p.name}${p.required ? " *" : ""}: ${p.type}${p.default ? ` = ${p.default}` : ""}\n      ${p.description}`).join("\n")}`);
      if (c.example) console.log(`\nExample:\n  ${c.example}`);
      if (c.related) console.log(`\nRelated: ${c.related.join(", ")}`);
    }
  } else if (sub === "search" || sub === "suggest") {
    const q = rest.join(" ");
    if (!q) fail(`Usage: ds docs ${sub} <query>`);
    const hits = rank(q).slice(0, sub === "suggest" ? 6 : 10);
    if (opt.json) json(hits.map((x) => ({ ...meta(x.c), score: x.s })));
    else if (!hits.length) console.log("No matches. Try `ds docs list` or `ds docs categories`.");
    else {
      hits.forEach((x) => console.log(line(x.c)));
      if (hits.some((x) => x.c.status === "planned")) console.log("\n[plan] = documented but not implemented yet");
    }
  } else if (COMMANDS[sub]) COMMANDS[sub](rest);
  else fail("Usage: ds docs <list|lookup|search|suggest|categories|template|templates|component>");
} else fail(`Unknown command "${cmd}". Run ds --help`);
