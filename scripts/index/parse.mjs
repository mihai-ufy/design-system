// Small, dependency-free readers for the TypeScript/TSX in src/, enough to derive a component's contract
// (props, kinds, tokens) and a block's composition. Everything works on positions of the original file: comments
// are blanked to same-length spaces (`blank`) so structure is read from `blank` while text — a prop's JSDoc — is
// still sliced from the original at the same offset. There is no type checker here (TypeScript 7 ships no JS API),
// so the readers cover the shapes src/ actually uses and stop where inference would be needed.

/** Blanks comments (keeping length and newlines) and leaves strings alone, so offsets stay valid. */
export function blank(source) {
  const out = source.split("");
  let i = 0;
  const quote = () => {
    const q = source[i];
    i++;
    while (i < source.length) {
      if (source[i] === "\\") i += 2;
      else if (source[i] === q) { i++; return; }
      else i++;
    }
  };
  while (i < source.length) {
    const c = source[i];
    if (c === "/" && source[i + 1] === "/") {
      while (i < source.length && source[i] !== "\n") { out[i] = " "; i++; }
    } else if (c === "/" && source[i + 1] === "*") {
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) { if (source[i] !== "\n") out[i] = " "; i++; }
      for (let k = 0; k < 2 && i < source.length; k++, i++) if (source[i] !== "\n") out[i] = " ";
    } else if ((c === '"' || c === "'") && /[A-Za-z0-9_$]/.test(source[i - 1] ?? "") && /[A-Za-z0-9_$]/.test(source[i + 1] ?? "")) i++; // a quote inside a word ("host's", JSX text) opens no string
    else if (c === '"' || c === "'" || c === "`") quote();
    else i++;
  }
  return out.join("");
}

/** The text of a comment that ends at or before `at`, skipping whitespace, or "". */
export function docBefore(source, at) {
  const before = source.slice(0, at).trimEnd();
  const end = before.lastIndexOf("*/");
  if (end < 0 || before.slice(end + 2).trim()) return "";
  const start = before.lastIndexOf("/*", end);
  if (start < 0) return "";
  const body = before.slice(start + 2, end);
  if (!/^\*/.test(body.trimStart())) return "";
  return body.split("\n").map((l) => l.replace(/^\s*\*?\s?/, "")).join(" ").replace(/\s+/g, " ").trim();
}

/** Index of the `}`/`)`/`]` that closes the bracket at `at`, or -1 when the file is unbalanced. */
function matchBracket(text, at) {
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const open = text[at];
  const want = pairs[open];
  if (!want) return -1;
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") { i = skipString(text, i) - 1; continue; }
    if (c === open) depth++;
    else if (c === want && --depth === 0) return i;
  }
  return -1;
}

/** Reads one balanced `<...>`/`(...)`/`{...}` group's contents, honouring strings and nested groups. */
function groupContents(text, at, open, close) {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") {
      const q = c;
      i++;
      while (i < text.length && text[i] !== q) { if (text[i] === "\\") i++; i++; }
    } else if (c === open) depth++;
    else if (c === close && --depth === 0) return text.slice(at + 1, i);
  }
  return "";
}

export { groupContents, matchBracket };

/**
 * Members of an `interface`/`type` body: `{ name, optional, type, doc }` for each property signature.
 * Index signatures (`[k: string]: unknown`) and call signatures are reported separately as `index`.
 */
/**
 * Members of an `interface`/`type` body: `{ name, optional, type, doc }` per property signature, plus
 * `{ index: true, text }` for index signatures. `ctx` = `{ source, base }`, the file and the offset of `body`, so a
 * member's JSDoc (which `blank` erases) is read from the original file at the same position.
 */
export function members(body, ctx = {}) {
  const props = [];
  let chunk = "";
  let start = -1;
  let depth = 0;
  let quote = null;
  const push = () => {
    const text = chunk.trim();
    const at = start;
    chunk = "";
    start = -1;
    if (!text) return;
    const doc = ctx.source && at >= 0 ? docBefore(ctx.source, ctx.base + at) : "";
    // A member is `name?: type`, where the name is an identifier or a quoted key ("aria-label").
    const m = text.match(/^(?:readonly\s+)?(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))\s*(\?)?\s*:/);
    if (!m) { props.push({ index: true, text, doc }); return; }
    props.push({ name: m[1] ?? m[2] ?? m[3], optional: !!m[4], type: text.slice(m[0].length).trim(), doc, index: text[0] === "[" });
  };
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; chunk += c; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; chunk += c; continue; }
    if ("([{<".includes(c)) { depth++; chunk += c; continue; }
    if (")]}>".includes(c)) { if (depth === 0) continue; depth--; chunk += c; continue; }
    if (c === ";" && depth === 0) { push(); continue; }
    if (!chunk && /\s/.test(c)) continue;
    if (!chunk) start = i;
    chunk += c;
  }
  push();
  return props;
}

/** The `name?: type` list of a declaration header, e.g. the parameters of `export function X(props: P) {`. */
export function parameters(text, at) {
  const open = text.indexOf("(", at);
  if (open < 0) return [];
  const inner = groupContents(text, open, "(", ")");
  const out = [];
  let depth = 0;
  let chunk = "";
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (c === "(" || c === "[" || c === "{" || c === "<") depth++;
    else if (c === ")" || c === "]" || c === "}" || c === ">") depth--;
    if (c === "," && depth === 0) { out.push(chunk); chunk = ""; continue; }
    chunk += c;
  }
  if (chunk.trim()) out.push(chunk);
  return out.map((p) => p.trim()).filter(Boolean);
}

/** The JSDoc "Default ..." a prop's comment states, when it states one. */
export function statedDefault(doc) {
  const m = doc.match(/\bDefault\s+(?:`)?([^`,.;)]+?)(?:`)?(?=[.,;]|\s+[^`]*$|$)/);
  return m ? m[1].trim().replace(/[.)]$/, "") : null;
}

/** The string literals of a union type (`"a" | "b"`), or null when the type is not a literal union. */
export function literalValues(type) {
  const parts = splitTop(type, "|").map((p) => p.trim());
  if (!parts.length || !parts.every((p) => /^"(?:[^"\\]|\\.)*"$/.test(p))) return null;
  return parts.map((p) => p.slice(1, -1));
}

/** Splits on a separator that is not inside brackets, quotes or angle brackets. */
export function splitTop(text, sep) {
  const out = [];
  let depth = 0;
  let quote = null;
  let chunk = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { chunk += c; if (c === "\\") chunk += text[++i] ?? ""; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; chunk += c; continue; }
    if ("([{<".includes(c)) depth++;
    else if (")]}>".includes(c)) depth--;
    if (c === sep && depth === 0) { out.push(chunk); chunk = ""; continue; }
    chunk += c;
  }
  if (chunk.trim()) out.push(chunk);
  return out;
}

/** End of the string literal that starts at `at` in `text`. */
export function skipString(text, at) {
  const q = text[at];
  for (let i = at + 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === q) return i + 1;
  }
  return text.length;
}

/**
 * Reads the JSX tag that starts at `at`: its name, whether it closes itself, where the tag ends and its attribute
 * names. Attribute values are skipped whole (strings, `{...}` groups), so a `>` inside an expression ends nothing.
 */
export function readTag(text, at) {
  let i = at + 1;
  while (i < text.length && /[\w$.]/.test(text[i])) i++;
  const name = text.slice(at + 1, i);
  const attrs = [];
  // The inner text of each `{...}` attribute value, so JSX nested in one (e.g. `footer={<ChatInput />}`)
  // can be scanned too instead of being skipped whole.
  const exprs = [];
  while (i < text.length) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") { i = skipString(text, i); continue; }
    if (c === "{") { const end = matchBracket(text, i); exprs.push(text.slice(i + 1, end < 0 ? text.length : end)); i = end < 0 ? text.length : end + 1; continue; }
    if (c === "=") {
      const m = text.slice(0, i).match(/([A-Za-z_$][\w$:-]*)\s*$/);
      if (m) attrs.push(m[1]);
      i++;
      continue;
    }
    if (c === "/") {
      const next = text.slice(i + 1).match(/^\s*>/)
      if (next) return { name, attrs, exprs, selfClosing: true, end: i + next[0].length + 1, conditional: hasBranchAttr(text, i) };
      i++;
      continue;
    }
    if (c === ">") return { name, attrs, exprs, selfClosing: false, end: i + 1, conditional: hasBranchAttr(text, at, i) };
    i++;
  }
  return { name, attrs, exprs, selfClosing: true, end: text.length, conditional: false };
}

/** Whether a tag's attributes carry a branch (`when`, `each`, `fallback`), which makes its children conditional. */
function hasBranchAttr(text, from, to = text.length) {
  return /\b(when|each|fallback)\s*=/.test(text.slice(from, to));
}

const CONDITIONAL_TAGS = new Set(["Show", "For", "Index", "Switch", "Match", "Suspense", "ErrorBoundary"]);

/**
 * Every component tag in a file's JSX, in order of first appearance: `{ name, at, conditional }`. `conditional` is
 * true when every use sits in a branch that may not render (`<Show>`, `<For>`, `{x && <Y/>}`, a ternary), which is
 * how a template's optional parts are told from its required ones. Tags nested in an attribute value
 * (`footer={<ChatInput />}`) count too, inheriting the conditionality of where the host tag sits.
 */
export function jsxUsages(source) {
  const out = [];
  const seen = new Map();
  const record = (name, at, conditional) => {
    if (!/^[A-Z]/.test(name)) return;
    const hit = seen.get(name);
    if (hit) { if (!conditional) hit.conditional = false; return; }
    const use = { name, at, conditional };
    seen.set(name, use);
    out.push(use);
  };
  const scan = (text, inherited) => {
    const b = blank(text);
    const stack = [];
    const conditional = () => inherited || stack.some((f) => f.conditional);
    let i = 0;
    while (i < b.length) {
      const c = b[i];
      if ((c === '"' || c === "'") && /[A-Za-z0-9_$]/.test(b[i - 1] ?? "") && /[A-Za-z0-9_$]/.test(b[i + 1] ?? "")) { i++; continue; } // a quote inside a word opens no string
      if (c === '"' || c === "'" || c === "`") { i = skipString(b, i); continue; }
      if (c === "<" && /[A-Za-z_]/.test(b[i + 1] ?? "")) {
        const tag = readTag(b, i);
        const after = b.slice(tag.end, tag.end + 1);
        // A tag is JSX when it closes itself, is followed by an attribute, a child tag or whitespace, or carries the
        // `when`/`each` of a control-flow component; a `<T>` type argument has none of those.
        const looksJsx = tag.selfClosing || tag.attrs.length > 0 || tag.conditional || after === "" || /[\s>/]/.test(after)
          || after === "<" || after === "{" || /^[A-Za-z.]/.test(b[tag.end] ?? "");
        if (looksJsx && tag.name) {
          record(tag.name, i, conditional());
          for (const expr of tag.exprs ?? []) scan(expr, conditional());
          if (!tag.selfClosing) stack.push({ name: tag.name.split(".").pop(), element: true, conditional: conditional() || CONDITIONAL_TAGS.has(tag.name.split(".").pop()) || tag.conditional });
        }
        i = tag.end;
        continue;
      }
      if (c === "<" && b[i + 1] === "/") {
        const close = b.slice(i).match(/^<\/\s*([A-Za-z_$][\w$]*)\s*>/)
        if (close) {
          const name = close[1].split(".").pop();
          const at = stack.map((f) => f.name).lastIndexOf(name);
          if (at >= 0) stack.length = at;
          i += close[0].length;
          continue;
        }
        i += 2;
        continue;
      }
      if (c === "{") {
        const end = matchBracket(b, i);
        const inner = b.slice(i + 1, end < 0 ? b.length : end);
        // A `{` in JSX children is an expression container: `{cond && <X/>}`, `{items.map(...)}`, `{(m) => (...)}`.
        // Any other `{` is ordinary JavaScript (a block, an object literal), which says nothing about rendering.
        const child = stack.length > 0 && stack[stack.length - 1].element;
        stack.push({ element: false, closeAt: end < 0 ? -1 : end, conditional: child && /&&|\?|\bShow\b/.test(inner) });
        i++;
        continue;
      }
      if (c === "}") {
        const top = stack[stack.length - 1];
        if (top && top.closeAt === i) stack.pop();
        i++;
        continue;
      }
      i++;
    }
  };
  scan(source, false);
  return out;
}
