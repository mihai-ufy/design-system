/**
 * Icon catalog helpers for the /icons gallery. Pure (no Solid, no DOM) so the Vite plugin in
 * vite.config.ts can build trimmed catalogs at build time and tests can cover them.
 *
 * Flow: @iconify-json/<prefix>/icons.json --buildCatalog--> Catalog (virtual:icon-catalog/<prefix>)
 *       --searchIcons--> grid; --toSvg / toSolidComponent--> copy actions.
 */

/** The subset of the Iconify JSON format we read. */
export interface IconifyIcon { body: string; width?: number; height?: number; hidden?: boolean; hFlip?: boolean; vFlip?: boolean; rotate?: number }
export interface IconifyAlias { parent: string; width?: number; height?: number; hidden?: boolean; hFlip?: boolean; vFlip?: boolean; rotate?: number }
export interface IconifyJSON { prefix: string; icons: Record<string, IconifyIcon>; aliases?: Record<string, IconifyAlias>; width?: number; height?: number }

export interface CatalogIcon {
  name: string;
  /** Inner SVG markup exactly as the library ships it (aliases' flips/rotation baked in). */
  body: string;
  /** Other names that draw the same glyph (Iconify aliases without a transform). Searchable, not shown as tiles. */
  aliases?: string[];
  /** Only set when the icon differs from the catalog's default size. */
  width?: number;
  height?: number;
}

export interface Catalog { prefix: string; width: number; height: number; icons: CatalogIcon[] }

/**
 * Which names the gallery shows per Iconify prefix. Keeps one style per library so the grid stays
 * light and consistent: Phosphor regular weight, Remix line, Tabler outline.
 */
export const VARIANT_FILTERS: Record<string, (name: string) => boolean> = {
  ph: (n) => !/-(bold|fill|thin|light|duotone)$/.test(n),
  ri: (n) => !/-fill$/.test(n),
  tabler: (n) => !/-filled$/.test(n),
};

/** Short note shown next to the count when a library is filtered to one style. */
export const VARIANT_NOTES: Record<string, string> = { ph: "regular weight", ri: "line style", tabler: "outline style" };

interface Transform { hFlip: boolean; vFlip: boolean; rotate: number }

/** Wraps a body in the transform Iconify describes (same order as scripts/icons/gen.mjs). */
export function applyTransform(body: string, t: Transform, w: number, h: number): string {
  const ops: string[] = [];
  if (t.hFlip) ops.push(`translate(${w} 0) scale(-1 1)`);
  if (t.vFlip) ops.push(`translate(0 ${h}) scale(1 -1)`);
  if (t.rotate) ops.push(`rotate(${t.rotate * 90} ${w / 2} ${h / 2})`);
  return ops.length ? `<g transform="${ops.join(" ")}">${body}</g>` : body;
}

/**
 * Follows an alias chain to its icon, combining the aliases' transforms the Iconify way
 * (flips toggle, rotations add up; the icon's own transform is not included).
 * Returns undefined for broken or circular chains.
 */
export function resolveAlias(json: IconifyJSON, name: string): { root: string; icon: IconifyIcon; t: Transform; width?: number; height?: number } | undefined {
  const t: Transform = { hFlip: false, vFlip: false, rotate: 0 };
  let width: number | undefined, height: number | undefined;
  let current = name;
  for (let depth = 0; depth < 16; depth++) {
    const icon = json.icons[current];
    if (icon) return { root: current, icon, t, width, height };
    const alias = json.aliases?.[current];
    if (!alias) return undefined;
    if (alias.hFlip) t.hFlip = !t.hFlip;
    if (alias.vFlip) t.vFlip = !t.vFlip;
    t.rotate = (t.rotate + (alias.rotate ?? 0)) % 4;
    width ??= alias.width;
    height ??= alias.height;
    current = alias.parent;
  }
  return undefined;
}

/**
 * Turns an Iconify JSON file into the gallery's catalog: drops hidden (deprecated) icons and
 * other styles (`keep`), folds plain aliases into their parent's `aliases`, and turns aliases with a
 * flip/rotation into tiles of their own with the transform baked into the body.
 */
export function buildCatalog(json: IconifyJSON, keep: (name: string) => boolean = () => true): Catalog {
  const W = json.width ?? 16, H = json.height ?? 16;
  const icons: CatalogIcon[] = [];
  const byName = new Map<string, CatalogIcon>();
  const sized = (entry: CatalogIcon, w?: number, h?: number) => {
    if (w !== undefined && w !== W) entry.width = w;
    if (h !== undefined && h !== H) entry.height = h;
    return entry;
  };
  for (const [name, icon] of Object.entries(json.icons)) {
    if (icon.hidden || !keep(name)) continue;
    const w = icon.width ?? W, h = icon.height ?? H;
    const entry = sized({ name, body: applyTransform(icon.body, { hFlip: !!icon.hFlip, vFlip: !!icon.vFlip, rotate: icon.rotate ?? 0 }, w, h) }, icon.width, icon.height);
    icons.push(entry);
    byName.set(name, entry);
  }
  for (const [name, alias] of Object.entries(json.aliases ?? {})) {
    if (alias.hidden || !keep(name)) continue;
    const r = resolveAlias(json, name);
    if (!r) continue;
    const plain = !r.t.hFlip && !r.t.vFlip && !r.t.rotate && r.width === undefined && r.height === undefined;
    const parent = byName.get(r.root);
    if (plain && parent) {
      (parent.aliases ??= []).push(name);
      continue;
    }
    const w = r.width ?? r.icon.width ?? W, h = r.height ?? r.icon.height ?? H;
    const t = { hFlip: r.t.hFlip !== !!r.icon.hFlip, vFlip: r.t.vFlip !== !!r.icon.vFlip, rotate: (r.t.rotate + (r.icon.rotate ?? 0)) % 4 };
    const entry = sized({ name, body: applyTransform(r.icon.body, t, w, h) }, r.width ?? r.icon.width, r.height ?? r.icon.height);
    icons.push(entry);
  }
  icons.sort((a, b) => a.name.localeCompare(b.name));
  return { prefix: json.prefix, width: W, height: H, icons };
}

const words = (s: string) => s.toLowerCase().split(/[\s\-_/]+/).filter(Boolean);

/**
 * Filters icons by a free-text query. Every query word must appear in the name or an alias;
 * results are ranked exact name, then name prefix, then the rest, alphabetically within each.
 * `semantic` names (design-system names) also match, so "trash-2" finds Tabler's "trash".
 */
export function searchIcons(icons: CatalogIcon[], query: string, semantic?: (icon: CatalogIcon) => readonly string[] | undefined): CatalogIcon[] {
  const q = query.trim().toLowerCase();
  if (!q) return icons;
  const terms = words(q);
  const joined = terms.join("-");
  const scored: { icon: CatalogIcon; rank: number }[] = [];
  for (const icon of icons) {
    const names = [icon.name, ...(icon.aliases ?? []), ...(semantic?.(icon) ?? [])];
    const hay = names.join(" ");
    if (!terms.every((t) => hay.includes(t))) continue;
    const rank = names.some((n) => n === joined) ? 0 : names.some((n) => n.startsWith(joined)) ? 1 : icon.name.includes(joined) ? 2 : 3;
    scored.push({ icon, rank });
  }
  // Array.prototype.sort is stable, so the catalog's alphabetical order survives inside each rank.
  return scored.sort((a, b) => a.rank - b.rank).map((s) => s.icon);
}

/** Strips per-path stroke widths so a library body compares equal to its semantic-set copy. */
export const normalizeBody = (body: string) => body.replace(/\s*stroke-width="[^"]*"/g, "");

/**
 * Maps catalog bodies to the semantic names drawing them. The semantic sets are generated from the
 * same Iconify data (stroke widths stripped), so equal normalized bodies mean "this is the glyph".
 */
export function semanticIndex(icons: Partial<Record<string, unknown>>): Map<string, string[]> {
  const index = new Map<string, string[]>();
  for (const [name, def] of Object.entries(icons)) {
    if (typeof def !== "string") continue;
    const key = normalizeBody(def);
    const list = index.get(key);
    if (list) list.push(name); else index.set(key, [name]);
  }
  return index;
}

export interface SemanticCatalog {
  catalog: Catalog;
  /** Tiles that draw a design-system icon, with the semantic names they draw. */
  semantic: Map<CatalogIcon, string[]>;
  /** Semantic glyphs the catalog lacks (deprecated upstream, or derived like a filled star), added as tiles. */
  extras: CatalogIcon[];
}

/**
 * Marks which catalog tiles a semantic set draws, and adds tiles for semantic glyphs the catalog lacks
 * so the gallery always shows the whole design-system set. Those bodies had their stroke width stripped
 * by the generator, so they get the library's usual width back (read from the catalog) to match their neighbours.
 */
export function withSemantic(catalog: Catalog, set: Partial<Record<string, unknown>>): SemanticCatalog {
  const index = semanticIndex(set);
  const semantic = new Map<CatalogIcon, string[]>();
  const covered = new Set<string>();
  for (const icon of catalog.icons) {
    const names = index.get(normalizeBody(icon.body));
    if (!names) continue;
    semantic.set(icon, names);
    for (const n of names) covered.add(n);
  }
  const stroke = catalog.icons.map((i) => /stroke-width="([^"]+)"/.exec(i.body)?.[1]).find(Boolean);
  const extras: CatalogIcon[] = [];
  for (const [name, def] of Object.entries(set)) {
    if (typeof def !== "string" || covered.has(name)) continue;
    const body = stroke && /stroke="currentColor"/.test(def) && !/stroke-width=/.test(def) ? `<g stroke-width="${stroke}">${def}</g>` : def;
    const icon: CatalogIcon = { name, body };
    extras.push(icon);
    semantic.set(icon, [name]);
  }
  if (!extras.length) return { catalog, semantic, extras };
  const icons = [...catalog.icons, ...extras].sort((a, b) => a.name.localeCompare(b.name));
  return { catalog: { ...catalog, icons }, semantic, extras };
}

const viewBoxOf = (c: Pick<Catalog, "width" | "height">, icon: CatalogIcon) => `0 0 ${icon.width ?? c.width} ${icon.height ?? c.height}`;

/** Standalone SVG file content: the library's own body, 24px, colored by currentColor. */
export function toSvg(c: Pick<Catalog, "width" | "height">, icon: CatalogIcon, size = 24): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBoxOf(c, icon)}">${icon.body}</svg>`;
}

/** "chevron-left" -> "ChevronLeftIcon"; names starting with a digit get an "Icon" prefix instead. */
export function componentName(name: string): string {
  const pascal = name.split(/[^a-zA-Z0-9]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join("");
  return /^[0-9]/.test(pascal) ? `Icon${pascal}` : `${pascal}Icon`;
}

/** Splits a flat body into one element per line for readable snippets. */
const pretty = (body: string, indent: string) => body.replace(/></g, ">\n<").split("\n").map((l) => indent + l).join("\n");

/** A copy-paste Solid component with the SVG inlined; spreads props so class/size/aria can be set. */
export function toSolidComponent(c: Pick<Catalog, "width" | "height">, icon: CatalogIcon): string {
  return `import type { JSX } from "@solidjs/web";

export function ${componentName(icon.name)}(props: JSX.SvgSVGAttributes<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="${viewBoxOf(c, icon)}" aria-hidden="true" {...props}>
${pretty(icon.body, "      ")}
    </svg>
  );
}
`;
}
