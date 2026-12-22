import "./Text.css";
import { omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled
    (and an unknown `as` would render a different element, or none at all). As in Button. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value !== "string" ? fallback : (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

const elements = ["p", "span", "div", "h1", "h2", "h3", "h4", "label", "strong", "em"] as const;
const sizes = ["xs", "sm", "md", "lg", "xl", "inherit"] as const;
const weights = ["regular", "medium", "semibold", "inherit"] as const;
const colors = ["default", "muted", "primary", "danger", "success", "warning"] as const;

export interface TextProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Rendered element. Any other value reads as "p". */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "label" | "strong" | "em";
  /** Font size token (default "md"). "inherit" keeps the size and line height of the surrounding text. Any other value reads as "md". */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "inherit";
  /** Default "regular". "inherit" keeps the weight of the surrounding text. Any other value reads as "regular". */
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
  const size = () => oneOf(sizes, props.size, "md");
  const weight = () => oneOf(weights, props.weight, "regular");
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
      class={["ds-text", size() === "inherit" ? "ds-text--size-inherit" : `ds-text--${size()}`, weight() === "inherit" ? "ds-text--weight-inherit" : `ds-text--${weight()}`, `ds-text--${color()}`, isTruncate() && "ds-text--truncate", clamped() !== undefined && "ds-text--clamp", isMono() && "ds-text--mono", props.class]}
    >
      {props.children}
    </Dynamic>
  );
}
