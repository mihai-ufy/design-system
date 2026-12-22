import "./ImageList.css";
import { For, Show, createMemo, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, cleanString } from "./sanitize";

export type ImageListVariant = "standard" | "masonry" | "quilted";

export interface ImageListItem {
  /** Image source. A blank or non-string `src` drops the item. */
  src: string;
  /** Accessible name for the image. A blank or non-string `alt` falls back to `title`, then to `""`. */
  alt?: string;
  /** Caption title, drawn in the caption overlay (grid variants) or under the image (masonry). A blank title draws no title. */
  title?: string;
  /** Caption subtitle, drawn under `title`. A blank subtitle draws nothing. */
  subtitle?: string;
  /** Rows spanned in the `quilted` variant only (ignored in `standard` and `masonry`). Default 1; clamped to 1…12. */
  rows?: number;
  /** Columns spanned in the `quilted` variant only (ignored in `standard` and `masonry`). Default 1; clamped to 1…`cols`. */
  cols?: number;
  /** Safe target for the image link. Blank or dangerous (`javascript:`/`data:`/`vbscript:`) hrefs draw a plain image. */
  href?: string;
}

export interface ImageListProps extends Omit<JSX.HTMLAttributes<HTMLUListElement>, "children" | "aria-label"> {
  /** Images to draw. Non-arrays read as no images, and a list with none draws nothing. */
  items: ImageListItem[];
  /** `standard`: uniform tiles cropped to `rowHeight`; `masonry`: natural heights in columns; `quilted`: tiles spanning `rows`/`cols`. Default "standard"; any other value reads as "standard". */
  variant?: ImageListVariant;
  /** Number of columns. Default 3; clamped to 1…12. */
  cols?: number;
  /** Gap between tiles in pixels. Default 4; clamped to 0…32. */
  gap?: number;
  /** Tile height in pixels for `standard` and `quilted`. Default 180; clamped to 40…480. Ignored by `masonry`. */
  rowHeight?: number;
  /** Only boolean `true` counts: every image loads lazily. Default false. */
  lazy?: boolean;
  /** Accessible name of the list. A blank or non-string name draws no attribute. */
  "aria-label"?: string;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const variants = ["standard", "masonry", "quilted"] as const;

/** A usable number, clamped, or `fallback` for non-numbers, non-finite values and out-of-range defaults. */
const clampNumber = (value: unknown, fallback: number, min: number, max: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

/** A usable integer, clamped, or `fallback` for non-numbers and non-finite values. */
const clampInt = (value: unknown, fallback: number, min: number, max: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.floor(value))) : fallback;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped. Tabs and newlines are stripped and leading
 * C0 controls/spaces ignored first, as the URL parser does, so `java\tscript:` does not slip past.
 * As in Link.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

interface CleanItem {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  rows: number;
  cols: number;
  href?: string;
}

/**
 * A responsive image grid, MUI's ImageList in this system: a `<ul>` of `<li>` tiles fed by an `items`
 * array. `standard` crops every tile to a fixed `rowHeight` with `object-fit: cover`; `quilted` keeps
 * that grid but honours per-item `rows`/`cols` spans; `masonry` switches to CSS columns so each image
 * keeps its natural aspect ratio. Captions overlay the tile on the grid variants and sit under the
 * image in masonry. Degenerate props read as defaults: unknown variants as "standard", out-of-range
 * `cols`/`gap`/`rowHeight` clamp, and items without a usable `src` drop out.
 */
export function ImageList(props: ImageListProps) {
  const rest = omit(props, "items", "variant", "cols", "gap", "rowHeight", "lazy", "aria-label", "class");
  const variant = (): ImageListVariant =>
    (variants as readonly string[]).includes(props.variant ?? "") ? props.variant! : "standard";
  const cols = () => clampInt(props.cols, 3, 1, 12);
  const gap = () => clampNumber(props.gap, 4, 0, 32);
  const rowHeight = () => clampNumber(props.rowHeight, 180, 40, 480);
  const lazy = () => props.lazy === true;
  const items = createMemo<CleanItem[]>(() => {
    if (!Array.isArray(props.items)) return [];
    const out: CleanItem[] = [];
    for (const raw of props.items) {
      if (!raw || typeof raw !== "object") continue;
      const r = raw as Partial<ImageListItem> & { src?: unknown; alt?: unknown; title?: unknown; subtitle?: unknown; rows?: unknown; cols?: unknown; href?: unknown };
      const src = cleanString(r.src);
      if (!src) continue;
      const title = cleanString(r.title);
      out.push({
        src,
        alt: cleanString(r.alt) ?? title ?? "",
        ...(title ? { title } : {}),
        ...(cleanString(r.subtitle) ? { subtitle: cleanString(r.subtitle) } : {}),
        rows: clampInt(r.rows, 1, 1, 12),
        cols: clampInt(r.cols, 1, 1, cols()),
        ...(safeHref(r.href) ? { href: safeHref(r.href) } : {}),
      });
    }
    return out;
  });
  // The sizing reaches the CSS as variables, merged into a string or object `style` the way AspectRatio
  // does: a string style used to be dropped outright, and a caller's own `--ds-image-list-*` must not
  // win over the props.
  const style = () => {
    const vars = `--ds-image-list-cols:${cols()};--ds-image-list-gap:${gap()}px;--ds-image-list-row-height:${rowHeight()}px`;
    return typeof props.style === "string" ? `${props.style};${vars}` : { ...props.style, "--ds-image-list-cols": String(cols()), "--ds-image-list-gap": `${gap()}px`, "--ds-image-list-row-height": `${rowHeight()}px` };
  };
  return (
    <Show when={items().length > 0}>
      <ul
        {...rest}
        aria-label={cleanString(props["aria-label"])}
        class={["ds-image-list", `ds-image-list--${variant()}`, cleanClass(props.class)]}
        style={style()}
      >
        <For each={items()}>
          {(item) => (
            <li
              class="ds-image-list__item"
              style={variant() === "quilted" ? { "grid-row": `span ${item.rows}`, "grid-column": `span ${item.cols}` } : undefined}
            >
              <Show
                when={item.href}
                fallback={<img class="ds-image-list__img" src={item.src} alt={item.alt} loading={lazy() ? "lazy" : "eager"} />}
              >
                <a class="ds-image-list__link" href={item.href}>
                  <img class="ds-image-list__img" src={item.src} alt={item.alt} loading={lazy() ? "lazy" : "eager"} />
                </a>
              </Show>
              <Show when={item.title || item.subtitle}>
                <figcaption class="ds-image-list__caption">
                  <Show when={item.title}><span class="ds-image-list__title">{item.title}</span></Show>
                  <Show when={item.subtitle}><span class="ds-image-list__subtitle">{item.subtitle}</span></Show>
                </figcaption>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
