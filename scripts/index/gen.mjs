#!/usr/bin/env node
/**
 * Generates `packages/cli/index.json`: what the `ds` CLI answers from, read out of the sources it documents.
 *
 *   components  every value export of the packages' barrels (packages/core/src/index.ts, packages/icons/src/icons/index.ts, following `export * from`), each with its
 *               kind, its import path and subpath, the props of its props interface (type, required, default and
 *               the JSDoc description) and the `--ds-*` tokens its own source and stylesheets use.
 *   templates   every block in src/docs/pages/blocks/library, each with the components it is composed of, in the
 *               order they first appear, marked required or optional (optional = it only ever renders in a branch:
 *               inside `<Show>`/`<For>` or behind `{cond && ...}` / a ternary).
 *
 *   node scripts/index/gen.mjs           # write packages/cli/index.json
 *   node scripts/index/gen.mjs --check   # exit 1 when the committed index is stale (CI runs `npm run check:index`)
 *
 * The output is committed and the CLI only reads it: nothing here runs at `ds` time, so an agent never reads
 * source and the index cannot drift silently — `--check` fails when it does. There is no type checker to lean on
 * (TypeScript 7 ships no JavaScript API), so the readers in ./parse.mjs cover the shapes src/ uses and record what
 * they cannot expand (`extends Omit<JSX.ButtonHTMLAttributes<...>>` stays as written instead of being invented).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve as resolvePath, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { componentEntries, kebab } from "../entries.mjs";
import { blank, docBefore, groupContents, literalValues, matchBracket, members, parameters, skipString, splitTop, statedDefault, jsxUsages } from "./parse.mjs";

const VERSION = 1;
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const BLOCKS_DIR = join("src", "docs", "pages", "blocks", "library");
const CACHE = new Map();
const read = (file) => CACHE.get(file) ?? CACHE.set(file, readFileSync(file, "utf8")).get(file);

/** The file a relative specifier from `from` points at, or null when there is none. */
function resolveSpecifier(from, spec) {
  const base = join(dirname(from), spec);
  return [".ts", ".tsx", "/index.ts", "/index.tsx"].map((ext) => base + ext).find(existsSync) ?? null;
}

/** A barrel's value exports, following re-exports: name -> { file, local }. */
function publicExports(indexFile) {
  const out = new Map();
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const source = read(file);
    const code = blank(source);
    for (const m of code.matchAll(/export\s*\*\s*from\s*["'](\.[^"']+)["']/g)) {
      const next = resolveSpecifier(file, m[1]);
      if (next) visit(next);
    }
    // A module reached through `export *` also makes its own declarations public.
    for (const m of code.matchAll(/export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g))
      if (!out.has(m[1])) out.set(m[1], { file, local: m[1] });
    for (const m of code.matchAll(/export\s*\{([^}]*)\}\s*(?:from\s*["'](\.[^"']+)["'])?/g)) {
      const target = m[2] ? resolveSpecifier(file, m[2]) : file;
      if (!target) continue;
      for (const raw of m[1].split(",")) {
        const item = raw.trim();
        if (!item || item.startsWith("type ") || item.startsWith("}")) continue;
        const [local, alias] = item.split(/\s+as\s+/).map((s) => s.trim());
        out.set(alias || local, { file: target, local });
      }
    }
  };
  visit(indexFile);
  return out;
}

/** The declarations and the named types of one module, located in the file. */
function facts(file) {
  const cached = CACHE.get(`facts:${file}`);
  if (cached) return cached;
  const source = read(file);
  const code = blank(source);
  const info = { file, source, code, declarations: new Map(), types: new Map() };
  const patterns = [
    [/export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g, "function"],
    [/export\s+(?:declare\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g, "const"],
    [/export\s+(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)/g, "class"],
  ];
  for (const [re, kind] of patterns)
    for (const m of code.matchAll(re)) if (!info.declarations.has(m[1])) info.declarations.set(m[1], { name: m[1], kind, pos: m.index });
  for (const m of code.matchAll(/export\s*\{([^}]*)\}(?!\s*from)/g))
    for (const raw of m[1].split(",")) {
      const item = raw.trim();
      if (!item) continue;
      const [local, alias] = item.split(/\s+as\s+/).map((s) => s.trim());
      const name = alias || local;
      if (!info.declarations.has(name)) info.declarations.set(name, { name, kind: "alias", local, pos: m.index });
    }
  const typeRe = /(?:export\s+)?(interface|type)\s+([A-Za-z_$][\w$]*)\s*(?:<[^={]*>)?\s*(extends\s+[^{=]+)?([{=])/g;
  for (const m of code.matchAll(typeRe)) {
    const name = m[2];
    if (info.types.has(name)) continue;
    const at = m.index + m[0].length - 1; // the `{` of an interface, the `=` of an alias
    const isInterface = m[1] === "interface";
    const body = isInterface
      ? { text: groupContents(code, at, "{", "}"), base: at + 1 }
      : { text: code.slice(at + 1, endOfStatement(code, at)).trim(), base: at + 1 };
    info.types.set(name, {
      name,
      kind: isInterface ? "interface" : "alias",
      extends: (m[3] ?? "").replace(/^\s*extends\s+/, "").trim(),
      ...(isInterface ? { body: body.text, base: body.base } : { rhs: body.text }),
    });
  }
  CACHE.set(`facts:${file}`, info);
  return info;
}

/** Where a `type X = ...` alias ends: the `;` that closes it, at bracket depth 0. */
function endOfStatement(code, from) {
  let depth = 0;
  for (let i = from; i < code.length; i++) {
    const c = code[i];
    if (c === '"' || c === "'" || c === "`") { i = skipString(code, i) - 1; continue; }
    if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (c === ";" && depth === 0) return i;
  }
  return code.length;
}

/** One-line form of a type, for output and for matching. */
const oneLine = (t) => t.replace(/\s+/g, " ").trim();

/**
 * The props of a declaration's first parameter, following the named types and `extends` it is built from.
 *
 * What src/ writes decides how far this goes: an interface contributes its members and those of its `extends`, an
 * alias contributes what its right-hand side says, and a union of object literals (a `label` that is required unless
 * `aria-label` is given) is merged into one prop per name — the type keeps every branch's form, and a prop whose
 * optionality differs between branches is marked `mixed` rather than guessed at. Types this cannot expand
 * (`Omit<JSX.ButtonHTMLAttributes<…>>`, a generic parameter) are kept as written in `inherits`, so the caller can say
 * "plus native attributes" instead of inventing a list.
 */
function contract(info, decl) {
  const params = parameters(info.code, decl.pos);
  const first = params[0];
  const acc = { props: new Map(), foreign: [], types: [] };
  if (!first) return acc;
  let annotation = first;
  if (first.startsWith("{")) annotation = first.slice(matchBracket(first, 0) + 1).replace(/^\s*:\s*/, "");
  else {
    const at = topLevelColon(first);
    if (at < 0) return acc;
    annotation = first.slice(at + 1).trim();
  }
  collect(info, annotation, new Set(), acc);
  return acc;
}

/** Adds one member to the accumulator, merging a name that several branches declare. */
function addProp(acc, member) {
  const prev = acc.props.get(member.name);
  if (!prev) { acc.props.set(member.name, { ...member, types: [member.type], mixed: false }); return; }
  if (!prev.types.includes(member.type)) prev.types.push(member.type);
  if (member.required !== prev.required) prev.mixed = true;
}

/** Reads a type expression — an annotation, a type alias's right-hand side, or an `extends` clause. */
function collect(info, text, seen, acc) {
  for (const part of splitTop(text, "&")) {
    let type = oneLine(part);
    // A grouped union arrives as `( | { … } | { … } )`: drop the brackets when they wrap the whole part.
    while (type.startsWith("(") && matchBracket(type, 0) === type.length - 1) type = oneLine(type.slice(1, -1));
    if (!type) continue;
    const name = type.match(/^[A-Za-z_$][\w$]*/)?.[0];
    const named = name && info.types.get(name);
    if (named && !seen.has(name)) {
      seen.add(name);
      acc.types.push(name);
      if (named.kind === "interface") {
        for (const m of members(named.body, { source: info.source, base: named.base })) if (m.name) addProp(acc, toProp(m));
        for (const parent of splitTop(named.extends, ",")) collect(info, oneLine(parent), seen, acc);
      } else collect(info, named.rhs, seen, acc);
      continue;
    }
    if (type.startsWith("{")) {
      const at = type.indexOf("{");
      // An inline literal's offsets are not the file's, so no JSDoc is attached to its members rather than a wrong one.
      for (const m of members(groupContents(type, at, "{", "}"), {}))
        if (m.name) addProp(acc, toProp(m));
      continue;
    }
    const branches = splitTop(type, "|");
    if (branches.length > 1) { collectUnion(info, branches, seen, acc); continue; }
    if (named) continue; // already resolved above; a cycle stops here
    acc.foreign.push(type);
  }
}

/** A union of forms: one prop per name, its type keeping every branch's, `mixed` when the branches disagree. */
function collectUnion(info, branches, seen, acc) {
  const parts = branches.map((b) => { const sub = { props: new Map(), foreign: [] }; collect(info, b, seen, sub); return sub; });
  for (const sub of parts) for (const f of sub.foreign) if (!acc.foreign.includes(f)) acc.foreign.push(f);
  const declared = new Map();
  for (const sub of parts) for (const name of sub.props.keys()) declared.set(name, (declared.get(name) ?? 0) + 1);
  for (const sub of parts)
    for (const [name, prop] of sub.props) {
      addProp(acc, { ...prop, required: prop.required && declared.get(name) === parts.length });
      if (declared.get(name) < parts.length) acc.props.get(name).mixed = true;
    }
}

/** Index of the `:` that separates a parameter's name from its type, at depth 0. */
function topLevelColon(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") { i = skipString(text, i) - 1; continue; }
    if ("([{<".includes(c)) depth++;
    else if (")]}>".includes(c)) depth--;
    else if (c === ":" && depth === 0) return i;
  }
  return -1;
}

/** One interface member as the accumulator's prop shape. */
const toProp = (m) => ({ name: m.name, type: oneLine(m.type), required: !m.optional, doc: m.doc ?? "" });

/**
 * What a component is called in one line: the JSDoc of its declaration, or of the interface its props come from when
 * the declaration has none (src/ puts the description on whichever comes first).
 */
function describes(info, decl) {
  const own = docBefore(info.source, decl.pos);
  if (own) return oneLine(own);
  for (const name of contract(info, decl).types) {
    // The match starts at `export`, so the JSDoc above it is the one that belongs to the declaration.
    const at = info.code.search(new RegExp(`(?:export\\s+)?(?:interface|type)\\s+${name}\\b`));
    const doc = at >= 0 ? docBefore(info.source, at) : "";
    if (doc) return oneLine(doc);
  }
  return null;
}

/** The `--ds-*` variables a component's own source and stylesheets use. */
function tokensOf(info) {
  const files = [info.file];
  for (const m of info.code.matchAll(/import\s*["'](\.[^"']+\.css)["']/g)) {
    const css = join(dirname(info.file), m[1]);
    if (existsSync(css)) files.push(css);
  }
  const found = new Set();
  for (const file of files)
    for (const m of read(file).matchAll(/--ds-[a-z0-9]+(?:-[a-z0-9]+)*/g)) found.add(m[0]);
  return [...found].sort();
}

/**
 * component | hook | function | value: what a public export is, read from its declaration. A JSX body shows a
 * closing tag (`</div>`), a self-closing one (`<span />`) or an attribute (`<Icon name="x"`), which is what tells a
 * component from a function that merely writes `<T>` in a generic or in a type argument.
 */
function kindOf(info, decl, name) {
  if (/^use[A-Z0-9]/.test(name)) return "hook";
  const text = body(info, decl);
  if (decl.kind === "const" && /^[[{'"0-9]/.test(valueStart(info, decl))) return "value";
  if (!text) return "function";
  if (/<\/[A-Za-z][\w$.]*\s*>|\s\/>|\s[A-Za-z][\w-]*=(?:"|')/.test(text)) return "component";
  return /\b(createSignal|createMemo|createEffect|useContext|onMount|onCleanup)\s*[<(]/.test(text) ? "hook" : "function";
}

/** What follows the `=` of a `const` declaration: the value it is given. */
function valueStart(info, decl) {
  const at = info.code.indexOf("=", decl.pos);
  return at < 0 ? "" : info.code.slice(at + 1).trimStart();
}

/** The body of a declaration, for reading what it does. */
function body(info, decl) {
  const open = info.code.indexOf("{", decl.pos);
  if (open < 0) return "";
  const close = matchBracket(info.code, open);
  return close < 0 ? "" : info.code.slice(open, close + 1);
}

/** The subpaths the package publishes, from the root barrel — the same list build-lib.mjs writes entries for. */
const publishedEntries = (indexSource) => new Set([...componentEntries(indexSource).map((e) => e.name), "icons"]);

/**
 * The subpath a module is published under. Core: components/<X>.tsx -> x, when the barrel lists it, else the root.
 * Icons: sets/<set> -> sets/<set>, glyphs -> glyphs, Icon -> Icon; everything else the barrel re-exports is the
 * icons package root (there is no /icons subpath any more).
 */
function entryOf(module, published, iconsBarrel) {
  if (iconsBarrel) {
    if (module.startsWith("icons/sets/")) return `sets/${module.split("/").pop()}`;
    if (module === "icons/glyphs") return "glyphs";
    if (module === "icons/Icon") return "Icon";
    return null;
  }
  if (!module.startsWith("components/")) return null;
  const entry = kebab(module.split("/").pop());
  return published.has(entry) ? entry : null;
}

function components(root) {
  // The core barrel (components, tokens, theme) and the icons barrel (Icon, sets, glyphs), both read from
  // the workspace source so the index answers for both published packages.
  const barrels = [
    { src: join(root, "packages/core/src"), indexFile: join(root, "packages/core/src/index.ts"), pkg: PKG(read(join(root, "packages/core/package.json"))), iconsBarrel: false },
    { src: join(root, "packages/icons/src"), indexFile: join(root, "packages/icons/src/icons/index.ts"), pkg: PKG(read(join(root, "packages/icons/package.json"))), iconsBarrel: true },
  ];
  const list = [];
  for (const { src, indexFile, pkgName, iconsBarrel } of barrels.map((b) => ({ ...b, pkgName: b.pkg }))) {
    const published = publishedEntries(read(indexFile));
    for (const [name, { file, local }] of publicExports(indexFile)) {
      const info = facts(file);
    const decl = info.declarations.get(local) ?? info.declarations.get(name);
    if (!decl) throw new Error(`${name}: no declaration found for "${local}" in ${relative(root, file)}`);
    const kind = kindOf(info, decl, name);
    const { props, foreign } = kind === "component" ? contract(info, decl) : { props: new Map(), foreign: [] };
    const entry = entryOf(relative(src, file).split(sep).join("/").replace(/\.(ts|tsx)$/, ""), published, iconsBarrel);
    list.push({
      name,
      package: pkgName,
      kind,
      entry,
      import: { name, from: entry ? `${pkgName}/${entry}` : pkgName },
      file: relative(root, file).split(sep).join("/"),
      description: describes(info, decl),
      inherits: foreign,
      props: [...props.values()].map((p) => ({
        name: p.name,
        type: [...new Set(p.types)].join(" | "),
        required: p.required,
        ...(statedDefault(p.doc) ? { default: statedDefault(p.doc) } : {}),
        ...([...new Set(p.types.flatMap((t) => literalValues(t) ?? []))].length ? { values: [...new Set(p.types.flatMap((t) => literalValues(t) ?? []))] } : {}),
        ...(p.doc ? { description: oneLine(p.doc) } : {}),
        ...(p.mixed ? { note: "required in some forms, optional in others; see the type" } : {}),
      })),
      tokens: tokensOf(info),
      });
    }
  }
  return list.sort((a, b) => (a.name < b.name ? -1 : 1));
}

const PKG = (pkgJson) => JSON.parse(pkgJson).name;

/** The literal of a `meta` field: a quoted string or a number. */
function literal(value) {
  const quote = value[0];
  if (quote === '"' || quote === "'") {
    const end = value.lastIndexOf(quote);
    return value.slice(1, end > 0 ? end : value.length).replace(/\\(['"\\])/g, "$1");
  }
  return Number(value);
}

/** `export const meta: BlockMeta = { ... }` of a block, read as data. */
function blockMeta(info) {
  const m = /export\s+const\s+meta\b[^=]*=/.exec(info.code);
  if (!m) throw new Error(`${info.file}: no \`export const meta\``);
  const open = info.code.indexOf("{", m.index + m[0].length);
  const text = groupContents(info.code, open, "{", "}");
  const meta = {};
  for (const part of splitTop(text, ",")) {
    const at = part.indexOf(":");
    if (at < 0) continue;
    const key = part.slice(0, at).trim();
    const value = part.slice(at + 1).trim();
    meta[key] = literal(value);
  }
  return meta;
}

function templates(root, known) {
  const dir = join(root, BLOCKS_DIR.split(sep).join("/"));
  const list = [];
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort()) {
    const file = join(dir, name);
    const info = facts(file);
    const id = name.replace(/\.tsx$/, "");
    const meta = blockMeta(info);
    for (const m of info.code.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*\/index["']/g))
      for (const raw of m[1].split(",")) {
        const item = raw.trim();
        // A `type` import is a type, not a value the block renders, so it is not part of the composition.
        if (item && !item.startsWith("type ") && !known.has(item)) throw new Error(`${id}: imports "${item}", which is not a public export`);
      }
    const used = new Map();
    for (const use of jsxUsages(info.source)) {
      if (!known.has(use.name)) continue;
      const hit = used.get(use.name);
      if (hit) hit.count++;
      else used.set(use.name, { name: use.name, required: !use.conditional, count: 1, order: used.size });
    }
    list.push({
      id,
      title: meta.title ?? id,
      category: meta.category ?? "",
      description: meta.description ?? "",
      file: relative(root, file).split(sep).join("/"),
      components: [...used.values()].sort((a, b) => a.order - b.order).map(({ name, required, count }) => ({ name, required, count })),
    });
  }
  return list;
}

/** The whole index, as data. Deterministic: no timestamps, fixed order, so `--check` is a plain comparison. */
export function buildIndex(root) {
  const list = components(root);
  const index = {
    version: VERSION,
    package: PKG(read(join(root, "packages/core/package.json"))),
    generator: "scripts/index/gen.mjs",
    components: list,
    templates: templates(root, new Set(list.map((c) => c.name))),
  };
  return index;
}

/** The bytes of the index: two-space JSON and a trailing newline, so a diff reads as a diff. */
export const render = (index) => `${JSON.stringify(index, null, 2)}\n`;

/** Where the committed index and the sources disagree, per entry. Empty when they agree. */
export function staleEntries(root, file, next = buildIndex(root)) {
  if (!existsSync(file)) return ["packages/cli/index.json is missing"];
  const current = JSON.parse(read(file));
  const diff = [];
  const byName = (list) => new Map(list.map((x) => [x.name ?? x.id, JSON.stringify(x)]));
  for (const [key, list] of [["component", next.components], ["template", next.templates]]) {
    const before = byName(current[key + "s"] ?? []);
    const after = byName(list);
    for (const name of after.keys()) if (!before.has(name)) diff.push(`${key} ${name} is new`);
    for (const name of before.keys()) if (!after.has(name)) diff.push(`${key} ${name} no longer exists`);
    for (const [name, json] of after) if (before.get(name) && before.get(name) !== json) diff.push(`${key} ${name} changed`);
  }
  if (current.version !== next.version || current.package !== next.package) diff.push("index header changed");
  return diff;
}

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const valueOf = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

if (resolvePath(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  const root = resolvePath(valueOf("--root", join(dirname(fileURLToPath(import.meta.url)), "..", "..")));
  const file = resolvePath(valueOf("--out", join(root, "packages/cli/index.json")));
  const index = buildIndex(root);
  if (flag("--check")) {
    const diff = staleEntries(root, file, index);
    if (diff.length) {
      console.error(`cli/index.json is stale. Run \`npm run index:gen\` and commit the result.\n${diff.map((d) => `  - ${d}`).join("\n")}`);
      process.exit(1);
    }
    console.log(`index OK: ${count(index.components.length, "component")}, ${count(index.templates.length, "template")}`);
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, render(index));
    console.log(`wrote ${relative(root, file)}: ${count(index.components.length, "component")}, ${count(index.templates.length, "template")}`);
  }
}
