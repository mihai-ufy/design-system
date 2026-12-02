/** Generates the llms.txt document from the docs nav and the component registry. Pure: no Solid or DOM deps. */

export interface LlmsSection { title: string; items: { title: string; path: string }[] }
export interface LlmsComponent {
  name: string;
  status: string;
  category?: string;
  description?: string;
  useWhen?: string[];
  avoidWhen?: string[];
  props?: { name: string; type: string; default?: string; description?: string }[];
}

export const SITE_URL = "https://design-system.sentimentbox.workers.dev/";

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export function generateLlmsTxt(sections: LlmsSection[], components: LlmsComponent[], siteUrl = SITE_URL): string {
  const byKey = new Map(components.map((c) => [key(c.name), c]));
  const out: string[] = [
    "# @neaguio/design-system",
    "",
    "> SolidJS 2.0 design system built on Kobalte: CSS-variable tokens (light and dark) and accessible components. Install `@neaguio/design-system` and import components from it, or one component module from `@neaguio/design-system/<name-in-kebab-case>` (e.g. `/prompt-input`); other icon sets come from `@neaguio/design-system/icons/<set>`. Components with status `planned` are documented but not implemented.",
    "",
  ];
  for (const s of sections) {
    out.push(`## ${s.title}`, "");
    for (const it of s.items) {
      const c = s.title === "Components" ? byKey.get(key(it.title)) : undefined;
      out.push(`- [${it.title}](${siteUrl}#${it.path})${c?.description ? `: ${c.description}` : ""}`);
    }
    out.push("");
  }
  out.push("## Component reference", "");
  for (const c of components.filter((c) => c.status === "available")) {
    out.push(`### ${c.name}`, "");
    if (c.description) out.push(c.description, "");
    if (c.useWhen?.length) out.push(`Use when: ${c.useWhen.join("; ")}`);
    if (c.avoidWhen?.length) out.push(`Avoid when: ${c.avoidWhen.join("; ")}`);
    if (c.props?.length) {
      out.push("Props:");
      for (const p of c.props) out.push(`- \`${p.name}\`: \`${p.type}\`${p.default !== undefined ? ` (default ${p.default})` : ""}${p.description ? ` ${p.description}` : ""}`);
    }
    out.push("");
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/** Extracts sections/items from the source of nav.ts (used by the Vite plugin, which cannot import Solid code). */
export function parseNavSource(src: string): LlmsSection[] {
  const sections: LlmsSection[] = [];
  // Top-bar pages (Blocks, Icons, Create) are declared as `{ title: "Icons", path: ICONS_PATH, … }`.
  const consts = new Map([...src.matchAll(/const ([A-Z_]+_PATH) = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const pages: LlmsSection = { title: "Pages", items: [] };
  for (const line of src.split("\n")) {
    const sec = line.match(/^\s*title: "([^"]+)",\s*$/);
    if (sec) { sections.push({ title: sec[1], items: [] }); continue; }
    const item = line.match(/\{ title: "([^"]+)", path: "([^"]+)"/);
    if (item && sections.length) { sections[sections.length - 1].items.push({ title: item[1], path: item[2] }); continue; }
    const top = line.match(/\{ title: "([^"]+)", path: ([A-Z_]+_PATH)\b/);
    if (top && consts.has(top[2])) pages.items.push({ title: top[1], path: consts.get(top[2])! });
  }
  return [...sections, pages].filter((s) => s.items.length);
}
