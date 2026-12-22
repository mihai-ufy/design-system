import "./CardMedia.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, nonBlank } from "./sanitize";

export type CardMediaObjectFit = "cover" | "contain" | "fill" | "none" | "scale-down";

export interface CardMediaProps extends Omit<JSX.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "title" | "height" | "loading" | "class" | "style"> {
  /** Image source. A blank or non-string `src` draws nothing: a media block with no image is no media block. */
  src: string;
  /** Accessible name for the image. A blank or non-string value falls back to `title`, then to `""` (decorative). */
  alt?: string;
  /** `title` attribute on the image; also the `alt` fallback when `alt` is blank. A blank or non-string value draws no attribute. */
  title?: string;
  /** Display height in pixels, filling the width. Default 180; non-numbers read as 180, non-integers floor, out-of-range values clamp to 40–480. */
  height?: number;
  /** How the image fills the block. Default "cover"; any other value reads as "cover". */
  objectFit?: CardMediaObjectFit;
  /** Makes the whole image a link. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href renders a plain image instead. */
  href?: string;
  /** Link target, for use with `href`. `target="_blank"` gets `rel="noopener noreferrer"` unless you pass a non-blank `rel`. */
  target?: string;
  /** Link rel, for use with `href`. A blank rel reads as no rel, so it never defeats the `_blank` guard above. */
  rel?: string;
  /** Image loading. Only "eager" opts out of the default "lazy"; any other value reads as "lazy". */
  loading?: "lazy" | "eager";
  /** Extra class on the image. Blank or non-string values draw nothing. */
  class?: string;
  /** Inline style; the `height` and `object-fit` from the props win over the caller's. */
  style?: string | JSX.CSSProperties;
}

const objectFits = ["cover", "contain", "fill", "none", "scale-down"] as const;

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. As in Paper. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value === "string" && (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so a media block never draws a dead or scriptable link.
 * Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL parser does,
 * so `java\tscript:` does not slip past the scheme test. As in Card.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/**
 * A media block for a `Card` (or any surface): an image filling the width at a fixed `height`,
 * cropped with `object-fit` (default "cover"), and linkable as a whole with `href` — MUI's
 * `CardMedia`. `Card`'s own `title` is a plain string and its `children` are unstyled, so a bare
 * `<img>` in a card gets no height or crop contract; `AspectRatio` reserves a ratio but draws no
 * image. Degenerate props read as defaults: a bad `src` draws nothing, a bad `height` is 180
 * (floored, clamped to 40–480), an unknown `objectFit` is "cover", and only "eager" opts out
 * of lazy loading. `href`/`target`/`rel` guards are the same as `Card`'s.
 */
export function CardMedia(props: CardMediaProps) {
  const rest = omit(props, "src", "alt", "title", "height", "objectFit", "href", "target", "rel", "loading", "class", "style");
  const src = () => nonBlank(props.src);
  const title = () => nonBlank(props.title);
  const alt = () => nonBlank(props.alt) ?? title() ?? "";
  const height = () =>
    typeof props.height !== "number" || !Number.isFinite(props.height)
      ? 180
      : Math.min(480, Math.max(40, Math.floor(props.height)));
  const objectFit = () => oneOf(objectFits, props.objectFit, "cover");
  const href = () => safeHref(props.href);
  /** A blank target draws no target attribute; a non-blank one is trimmed, so `" _blank "` still gets the guard below. */
  const target = () => (typeof props.target === "string" && props.target.trim() ? props.target.trim() : undefined);
  const rel = () =>
    typeof props.rel === "string" && props.rel.trim() ? props.rel : target() === "_blank" ? "noopener noreferrer" : undefined;
  const loading = () => (props.loading === "eager" ? "eager" : "lazy");
  // Height and object-fit reach the image as inline style, merged the way Masonry does it: a
  // string style is kept, and the media values win over the caller's.
  const style = () => {
    const media: Record<string, string> = { height: `${height()}px`, "object-fit": objectFit() };
    return typeof props.style === "string"
      ? `${props.style}${Object.entries(media).map(([k, v]) => `;${k}:${v}`).join("")}`
      : { ...props.style, ...media };
  };
  const image = () => (
    <img
      {...rest}
      src={src()}
      alt={alt()}
      title={title()}
      loading={loading()}
      data-height={height()}
      data-object-fit={objectFit()}
      class={["ds-card-media", cleanClass(props.class)]}
      style={style()}
    />
  );
  return (
    <Show when={src()} fallback={undefined}>
      <Show when={href()} fallback={image()}>
        {(safe) => (
          <a class="ds-card-media__link" href={safe()} target={target()} rel={rel()}>
            {image()}
          </a>
        )}
      </Show>
    </Show>
  );
}
