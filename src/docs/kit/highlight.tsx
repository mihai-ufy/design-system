import type { JSX } from "@solidjs/web";

/** Languages the docs code panels know how to colour. */
export type Lang = "tsx" | "css" | "bash" | "text";

type Rule = [RegExp, string];

const TSX: Rule[] = [
  [/^\/\/[^\n]*|^\/\*[\s\S]*?\*\//, "com"],
  [/^`(?:\\[\s\S]|[^`\\])*`|^"(?:\\.|[^"\\\n])*"|^'(?:\\.|[^'\\\n])*'/, "str"],
  [/^<\/?[A-Za-z][\w.]*/, "tag"],
  [/^\/?>/, "tag"],
  [/^(?:import|from|export|default|const|let|var|function|return|if|else|type|interface|extends|as|new|async|await|for|of|in|true|false|null|undefined)\b/, "kw"],
  [/^[A-Za-z_$][\w$-]*(?==)/, "attr"],
  [/^\d+(?:\.\d+)?/, "num"],
  [/^[A-Za-z_$][\w$]*/, ""],
  [/^\s+/, ""],
  [/^[\s\S]/, "pun"],
];

const CSS: Rule[] = [
  [/^\/\*[\s\S]*?\*\//, "com"],
  [/^"(?:\\.|[^"\\\n])*"|^'(?:\\.|[^'\\\n])*'/, "str"],
  [/^--[\w-]+/, "attr"],
  [/^@[\w-]+/, "kw"],
  [/^[\w-]+(?=\s*:)/, "kw"],
  [/^#[0-9a-fA-F]{3,8}\b|^-?\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|vh|vw|deg)?/, "num"],
  [/^[\w-]+/, ""],
  [/^\s+/, ""],
  [/^[\s\S]/, "pun"],
];

const BASH: Rule[] = [
  [/^#[^\n]*/, "com"],
  [/^"(?:\\.|[^"\\\n])*"|^'[^'\n]*'/, "str"],
  [/^(?:npm|npx|pnpm|yarn|bun|node|git|cd)\b/, "kw"],
  [/^--?[\w-]+/, "attr"],
  [/^[^\s"'#-]+/, ""],
  [/^\s+/, ""],
  [/^[\s\S]/, ""],
];

const RULES: Record<Exclude<Lang, "text">, Rule[]> = { tsx: TSX, css: CSS, bash: BASH };

/** Splits `code` into coloured tokens. Tiny, regex based and dependency free: good enough for doc snippets. */
export function tokenize(code: string, lang: Lang): [string, string][] {
  if (lang === "text") return [[code, ""]];
  const rules = RULES[lang];
  const out: [string, string][] = [];
  let rest = code;
  while (rest) {
    for (const [re, cls] of rules) {
      const m = re.exec(rest);
      if (!m || !m[0]) continue;
      const last = out[out.length - 1];
      if (last && last[1] === cls) last[0] += m[0];
      else out.push([m[0], cls]);
      rest = rest.slice(m[0].length);
      break;
    }
  }
  return out;
}

/** Renders highlighted code as spans (`.doc-tok--kw`, `--str`, …) for use inside `<code>`. */
export function highlight(code: string, lang: Lang): JSX.Element {
  return tokenize(code, lang).map(([text, cls]) => (cls ? <span class={`doc-tok--${cls}`}>{text}</span> : text)) as unknown as JSX.Element;
}
