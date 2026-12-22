import "./Masonry.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, hasContent } from "./sanitize";

/** A whole column count in 1…12, or undefined: a stray 0, 13 or 2.5 names no column, so the level is left unset. As in GridItem. */
const count = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 12 ? v : undefined;

/** A gap in 0…48px, or 12: non-numbers read as the default, non-integers floor, out-of-range values clamp. */
const gap = (v: unknown): number =>
  typeof v !== "number" || !Number.isFinite(v) ? 12 : Math.min(48, Math.max(0, Math.floor(v)));

export interface MasonryProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Base column count at every width, until a breakpoint level overrides it. Default 1; anything outside 1…12 reads as no base. */
  cols?: number;
  /** Columns below `sm` (640px). Overrides `cols` at this level. Default: `cols`, else 1. Anything outside 1…12 reads as unset. */
  xs?: number;
  /** Columns from `sm` (640px) up, until a larger breakpoint overrides it. Default: the level below, else 2. Anything outside 1…12 reads as unset. */
  sm?: number;
  /** Columns from `md` (768px) up, until a larger breakpoint overrides it. Default: the level below, else 3. Anything outside 1…12 reads as unset. */
  md?: number;
  /** Columns from `lg` (1024px) up, until a larger breakpoint overrides it. Default: the level below, else 4. Anything outside 1…12 reads as unset. */
  lg?: number;
  /** Columns from `xl` (1280px) up. Default: the level below, else 5. Anything outside 1…12 reads as unset. */
  xl?: number;
  /** Gap between columns and between stacked children, in pixels. Default 12; non-numbers read as 12, out-of-range values clamp to 0…48. */
  spacing?: number;
  /** Children laid out at their natural heights in the columns. Blank or empty children draw nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * A masonry layout, MUI's Masonry in this system: children flow top-to-bottom through CSS
 * columns at their natural heights, so a tall card never stretches its neighbours the way a
 * `Grid` row does. Column counts are mobile-first — `cols` is the base and each breakpoint
 * (`xs`…`xl`) overrides it from that width up, defaulting to 1/2/3/4/5 — and `spacing` is
 * the gap in pixels. It is a layout container only: it draws no surface, border or padding,
 * and its children keep their DOM order. Unlike `ImageList`'s `masonry` variant, which lays
 * out image tiles from an `items` array, any element can be a child here. Degenerate props
 * read as defaults: a bad count leaves its level unset, and a bad `spacing` is 12.
 */
export function Masonry(props: MasonryProps) {
  const rest = omit(props, "cols", "xs", "sm", "md", "lg", "xl", "spacing", "class", "style", "children");
  const levels = () => ({
    xs: count(props.xs) ?? count(props.cols),
    sm: count(props.sm),
    md: count(props.md),
    lg: count(props.lg),
    xl: count(props.xl),
  });
  const style = () => {
    const vars: Record<string, string> = { "--ds-masonry-gap": `${gap(props.spacing)}px` };
    for (const [key, value] of Object.entries(levels())) if (value !== undefined) vars[`--ds-masonry-cols-${key}`] = String(value);
    // Same merge as Grid's: a string style is kept, and the masonry variables win over the caller's.
    return typeof props.style === "string"
      ? `${props.style}${Object.entries(vars).map(([k, v]) => `;${k}:${v}`).join("")}`
      : { ...props.style, ...vars };
  };
  const l = levels();
  return (
    <Show when={hasContent(props.children)}>
      <div
        {...rest}
        data-cols-xs={l.xs}
        data-cols-sm={l.sm}
        data-cols-md={l.md}
        data-cols-lg={l.lg}
        data-cols-xl={l.xl}
        class={["ds-masonry", cleanClass(props.class)]}
        style={style()}
      >
        {props.children}
      </div>
    </Show>
  );
}
