import "./Text.css";
import { omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled
    (and an unknown `as` would render a different element, or none at all). As in Button. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value !== "string" ? fallback : (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

const elements = ["p", "span", "div", "h1", "h2", "h3", "h4", "h5", "h6", "label", "strong", "em"] as const;
const sizes = ["xs", "sm", "md", "lg", "xl", "2xl", "inherit"] as const;
const weights = ["regular", "medium", "semibold", "inherit"] as const;
const colors = ["default", "muted", "primary", "danger", "success", "warning"] as const;
/** Scale size for a heading whose size is omitted or degenerate: h1 down to h6, largest to smallest. */
const headingSizes: Partial<Record<(typeof elements)[number], (typeof sizes)[number]>> = {
  h1: "2xl", h2: "xl", h3: "lg", h4: "md", h5: "sm", h6: "xs",
};

export interface TextProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Rendered element. Any other value reads as "p". */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "label" | "strong" | "em";
  /** Font size token (default "md"). "inherit" keeps the size and line height of the surrounding text. A heading with no valid size takes its scale size instead (h1 "2xl", h2 "xl", h3 "lg", h4 "md", h5 "sm", h6 "xs"); an explicit size always wins. Any other value on a non-heading reads as "md". */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "inherit";
  /** Default "regular". "inherit" keeps the weight of the surrounding text. A heading with no valid weight is bold; an explicit weight always wins. Any other value on a non-heading reads as "regular". */
  weight?: "regular" | "medium" | "semibold" | "inherit";
  /** Default "default". The colored variants use the `--ds-*-text` tokens, readable on light and dark backgrounds. Any other value reads as "default". */
  color?: "default" | "muted" | "primary" | "danger" | "success" | "warning";
  /** Single line with ellipsis. Only boolean `true` counts. */
  truncate?: boolean;
  /** Wraps up to this many lines, then ends the last one with an ellipsis (e.g. `lines={2}` for a two-line title).
   * Fractions round down; a value below 1 or non-finite does not clamp. `truncate` wins when both are given. */
  lines?: number;
  /** Monospace font. Only boolean `true` counts. */
  mono?: boolean;
}

export function Text(props: TextProps) {
  const rest = omit(props, "as", "size", "weight", "color", "truncate", "lines", "mono", "class", "children", "style");
  const as = () => oneOf(elements, props.as, "p");
  const isHeading = () => as() in headingSizes;
  // The caller's size/weight, or undefined when omitted or degenerate: a heading then falls back to
  // its scale instead of to the body defaults, and an explicit value always wins over the scale.
  const givenSize = () => (typeof props.size === "string" && (sizes as readonly string[]).includes(props.size) ? (props.size as (typeof sizes)[number]) : undefined);
  const givenWeight = () => (typeof props.weight === "string" && (weights as readonly string[]).includes(props.weight) ? (props.weight as (typeof weights)[number]) : undefined);
  const size = () => givenSize() ?? headingSizes[as()] ?? "md";
  // undefined for a bare heading: the ds-text--heading rule supplies the bold weight, so a weight
  // class would only override it.
  const weight = () => givenWeight() ?? (isHeading() ? undefined : "regular");
  const color = () => oneOf(colors, props.color, "default");
  const isTruncate = () => props.truncate === true;
  const isMono = () => props.mono === true;
  // A line count the CSS can use: line-clamp takes a whole number of 1 or more, so fractions round down
  // and 0, negative, NaN and infinities clamp nothing. They used to leak through as e.g.
  // --ds-text-lines:Infinity, which the browser drops, leaving the text unclamped.
  const lines = () => (Number.isFinite(props.lines) && (props.lines as number) >= 1 ? Math.trunc(props.lines as number) : undefined);
  // truncate is single-line, so it wins over lines: both classes used to land together, and the clamp's
  // display then met truncate's white-space: nowrap, so the text stayed on one line anyway.
  const clamped = () => (isTruncate() ? undefined : lines());
  /** `lines` reaches the CSS as `--ds-text-lines`, merged into a string or object `style`. */
  const style = () => {
    const n = clamped();
    if (n === undefined) return props.style;
    return typeof props.style === "string" ? `${props.style};--ds-text-lines:${n}` : { ...props.style, "--ds-text-lines": String(n) };
  };
  return (
    <Dynamic
      component={as()}
      {...rest}
      style={style()}
      class={["ds-text", size() === "inherit" ? "ds-text--size-inherit" : `ds-text--${size()}`, isHeading() && "ds-text--heading", weight() !== undefined && (weight() === "inherit" ? "ds-text--weight-inherit" : `ds-text--${weight()}`), `ds-text--${color()}`, isTruncate() && "ds-text--truncate", clamped() !== undefined && "ds-text--clamp", isMono() && "ds-text--mono", props.class]}
    >
      {props.children}
    </Dynamic>
  );
}
