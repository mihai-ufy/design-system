import "./Grid.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass } from "./sanitize";

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw under a class nothing styles. */
const oneOf = <T extends readonly string[]>(list: T, value: string | undefined, fallback: T[number]): T[number] =>
  (list as readonly string[]).includes(value ?? "") ? (value as T[number]) : fallback;

/** A whole number in `min…max`, or undefined: a stray 0, 13 or 2.5 names no column, so the breakpoint is left unset. */
const span = (v: unknown, min = 1, max = 12): number | undefined =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : undefined;

export interface GridProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Number of equal columns in the track list. Default 12 (the `--ds-grid-columns` token); a non-integer or a value outside 1…24 reads as 12. */
  columns?: number;
  /** Gap between tracks, a whole number of `--ds-space-2` (8px) steps, the way MUI `spacing` multiplies the theme unit.
   *  Default 0 (spacing 2 is the `--ds-grid-gutter`); a non-integer or a value outside 0…12 reads as 0. */
  spacing?: number;
  /** Track alignment across the row (justify-content). Default "start"; an unknown value reads as "start". */
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
  /** Cross-axis alignment of items (align-items). Default "stretch"; an unknown value reads as "stretch". */
  align?: "start" | "center" | "end" | "stretch";
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * A 12-column CSS grid, MUI's Grid container in this system: equal `minmax(0, 1fr)` tracks, a `spacing`
 * gap and optional track/item alignment. Items are `GridItem`s; `Stack` is the one-axis flex alternative
 * and stays the right tool for a single row or column. Degenerate props read as defaults: bad
 * `columns`/`spacing` fall back to 12/0 and unknown `justify`/`align` read as "start"/"stretch".
 */
export function Grid(props: GridProps) {
  const rest = omit(props, "columns", "spacing", "justify", "align", "class", "style", "children");
  const style = () => {
    const cols = span(props.columns, 1, 24) ?? 12;
    const gap = span(props.spacing, 0, 12) ?? 0;
    // The gap reaches the CSS as a variable, merged into a string or object `style` the way Stack does:
    // a string style used to be dropped outright, and the gap used to lose to a `--ds-grid-gap` in the caller's style.
    return typeof props.style === "string"
      ? `${props.style};--ds-grid-columns:${cols};--ds-grid-gap:calc(var(--ds-space-2) * ${gap})`
      : { ...props.style, "--ds-grid-columns": String(cols), "--ds-grid-gap": `calc(var(--ds-space-2) * ${gap})` };
  };
  return (
    <div
      {...rest}
      class={[
        "ds-grid",
        `ds-grid--justify-${oneOf(["start", "center", "end", "between", "around", "evenly"] as const, props.justify, "start")}`,
        `ds-grid--align-${oneOf(["start", "center", "end", "stretch"] as const, props.align, "stretch")}`,
        cleanClass(props.class),
      ]}
      style={style()}
    >
      {props.children}
    </div>
  );
}

export interface GridItemProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Columns spanned below `sm`. A whole 1…12; anything else leaves the item full-width at this level. */
  xs?: number;
  /** Columns spanned from `sm` (640px) up, until a larger breakpoint overrides it. A whole 1…12; anything else leaves this level unset. */
  sm?: number;
  /** Columns spanned from `md` (768px) up, until a larger breakpoint overrides it. A whole 1…12; anything else leaves this level unset. */
  md?: number;
  /** Columns spanned from `lg` (1024px) up, until a larger breakpoint overrides it. A whole 1…12; anything else leaves this level unset. */
  lg?: number;
  /** Columns spanned from `xl` (1280px) up. A whole 1…12; anything else leaves this level unset. */
  xl?: number;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * One cell of a `Grid`, mobile-first: a level spans from its breakpoint up until a larger one
 * overrides it, and below the first level set it spans all columns, so an item with only `md={6}`
 * stacks full-width on phones and halves on tablets and up. Spans reach the CSS as
 * `--ds-grid-span-*` variables (see Grid.css), which a media query can read. Degenerate spans are
 * ignored per level rather than clamping, so `md={13}` does not silently become `md={12}`.
 */
export function GridItem(props: GridItemProps) {
  const rest = omit(props, "xs", "sm", "md", "lg", "xl", "class", "style", "children");
  const spans = () => ({
    xs: span(props.xs),
    sm: span(props.sm),
    md: span(props.md),
    lg: span(props.lg),
    xl: span(props.xl),
  });
  const style = () => {
    const vars: Record<string, string> = {};
    for (const [key, value] of Object.entries(spans())) if (value !== undefined) vars[`--ds-grid-span-${key}`] = String(value);
    // Same merge as Grid's: a string style is kept, and the span variables win over the caller's.
    return typeof props.style === "string"
      ? `${props.style}${Object.entries(vars).map(([k, v]) => `;${k}:${v}`).join("")}`
      : { ...props.style, ...vars };
  };
  const s = spans();
  return (
    <div
      {...rest}
      data-span-xs={s.xs}
      data-span-sm={s.sm}
      data-span-md={s.md}
      data-span-lg={s.lg}
      data-span-xl={s.xl}
      class={["ds-grid-item", cleanClass(props.class)]}
      style={style()}
    >
      {props.children}
    </div>
  );
}
