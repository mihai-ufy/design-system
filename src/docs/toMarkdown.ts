/** Serialize a rendered docs page into Markdown (best effort, DOM-based). */
const clean = (s: string) => s.replace(/\s+/g, " ");

function inline(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return clean(node.textContent ?? "");
  if (!(node instanceof HTMLElement)) return ""; // also drops inline SVG icons (SVGElement)
  if (node.dataset.md === "skip") return "";
  const inner = () => Array.from(node.childNodes).map(inline).join("");
  switch (node.tagName) {
    case "CODE": return "`" + (node.textContent ?? "").replace(/`/g, "'") + "`";
    case "STRONG": case "B": { const t = inner().trim(); return t ? `**${t}**` : ""; }
    case "EM": case "I": { const t = inner().trim(); return t ? `*${t}*` : ""; }
    case "A": { const t = inner().trim(); const h = node.getAttribute("href"); return h && t ? `[${t}](${h})` : t; }
    case "BR": return "\n";
    case "SCRIPT": case "STYLE": return "";
    default: return inner();
  }
}

const BLOCK = new Set(["P", "UL", "OL", "TABLE", "PRE", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "HR"]);

function table(el: HTMLElement): string {
  // Docs kit props tables keep descriptions out of the grid (behind an info button) but export them as a column.
  const extra = el.dataset.mdDesc;
  const rows = Array.from(el.querySelectorAll("tr")).map((tr, i) => {
    const cells = Array.from(tr.children).map((c) => inline(c).trim());
    if (extra) cells.push(i === 0 ? extra : clean(tr.dataset.desc ?? ""));
    return cells.map((c) => c.replace(/\|/g, "\\|"));
  });
  if (!rows.length) return "";
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => `| ${Array.from({ length: cols }, (_, i) => r[i] ?? "").join(" | ")} |`;
  return [pad(rows[0]), pad(Array(cols).fill("---")), ...rows.slice(1).map(pad)].join("\n");
}

function list(el: HTMLElement, depth: number): string {
  const ordered = el.tagName === "OL";
  return Array.from(el.children).filter((c) => c.tagName === "LI").map((li, i) => {
    const text = Array.from(li.childNodes).filter((n) => !(n instanceof HTMLElement && (n.tagName === "UL" || n.tagName === "OL"))).map(inline).join("").trim();
    const nested = Array.from(li.children).filter((c) => c.tagName === "UL" || c.tagName === "OL").map((c) => "\n" + list(c as HTMLElement, depth + 1)).join("");
    return `${"  ".repeat(depth)}${ordered ? `${i + 1}.` : "-"} ${text}${nested}`;
  }).join("\n");
}

function blocks(node: Node, out: string[]) {
  for (const child of Array.from(node.childNodes)) {
    if (!(child instanceof HTMLElement)) {
      const t = inline(child).trim();
      if (t) out.push(t);
      continue;
    }
    const tag = child.tagName;
    if (child.dataset.md === "skip") continue;
    if (tag === "SCRIPT" || tag === "STYLE" || (child.getAttribute("aria-hidden") === "true" && !BLOCK.has(tag))) continue;
    if (/^H[1-6]$/.test(tag)) out.push(`${"#".repeat(Number(tag[1]))} ${inline(child).trim()}`);
    else if (tag === "P") { const t = inline(child).trim(); if (t) out.push(t); }
    else if (tag === "UL" || tag === "OL") out.push(list(child, 0));
    else if (tag === "TABLE") out.push(table(child));
    else if (tag === "PRE") out.push("```\n" + (child.textContent ?? "").replace(/\n$/, "") + "\n```");
    else if (tag === "BLOCKQUOTE") out.push((child.textContent ?? "").trim().split("\n").map((l) => `> ${l}`).join("\n"));
    else if (tag === "HR") out.push("---");
    else if (child.querySelector("p,ul,ol,table,pre,h1,h2,h3,h4,h5,h6")) blocks(child, out);
    else { const t = inline(child).trim(); if (t) out.push(t); }
  }
}

export function toMarkdown(root: HTMLElement, title: string): string {
  const out: string[] = [`# ${title}`];
  const body = root.cloneNode(true) as HTMLElement;
  body.querySelectorAll(".docs-page__crumb, .docs-page__title, .docs-page__tools").forEach((n) => n.remove());
  blocks(body, out);
  return out.filter(Boolean).join("\n\n") + "\n";
}
