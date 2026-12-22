import "./Stack.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

/** A value that is one of `known`, else the first (the default) one: unknown enum props draw no unstyled class. */
const oneOf = <T extends string>(value: unknown, known: readonly T[]): T =>
  known.includes(value as T) ? (value as T) : known[0];

/** A gap step on the --ds-space-* scale: a whole 1…6, else the default 3 (an out-of-range step names no token). */
const gapStep = (v: unknown): number =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 6 ? v : 3;

/** A non-blank string, else nothing: a blank or non-string `class` draws no class. */
const classOf = (v: unknown): string | undefined =>
  typeof v === "string" && v.trim() ? v : undefined;

/**
 * A flex div with a gap. `class` is merged; a string or object `style` is merged with the `--ds-stack-gap`
 * variable, and the gap step wins over a `--ds-stack-gap` in the caller's style. Other div attributes (id, role,
 * aria-*, data-*, handlers) are passed on.
 */
export interface StackProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Main axis. Default "column"; an unknown value reads as "column". */
  direction?: "row" | "column";
  /** Space between children, a step of the --ds-space-* scale (sets --ds-stack-gap to var(--ds-space-N)). Default 3; a value that is not a whole 1…6 reads as 3. */
  gap?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Cross-axis alignment (align-items). Default "stretch"; an unknown value reads as "stretch". */
  align?: "start" | "center" | "end" | "stretch";
  /** Main-axis distribution (justify-content; "between" is space-between). Default "start"; an unknown value reads as "start". */
  justify?: "start" | "center" | "end" | "between";
  /** Let children wrap onto new lines (flex-wrap: wrap). Default false; only boolean `true` counts. */
  wrap?: boolean;
}

export function Stack(props: StackProps) {
  const rest = omit(props, "direction", "gap", "align", "justify", "wrap", "class", "style", "children");
  // The gap reaches the CSS as a variable, merged into a string or object `style` the way Phone does: a string
  // style used to be dropped outright, and the gap used to lose to a `--ds-stack-gap` in the caller's style.
  const style = () => {
    const g = gapStep(props.gap);
    return typeof props.style === "string"
      ? `${props.style};--ds-stack-gap:var(--ds-space-${g})`
      : { ...props.style, "--ds-stack-gap": `var(--ds-space-${g})` };
  };
  return (
    <div
      {...rest}
      class={["ds-stack", `ds-stack--${oneOf(props.direction, ["column", "row"])}`, `ds-stack--align-${oneOf(props.align, ["stretch", "start", "center", "end"])}`, `ds-stack--justify-${oneOf(props.justify, ["start", "center", "end", "between"])}`, props.wrap === true && "ds-stack--wrap", classOf(props.class)]}
      style={style()}
    >
      {props.children}
    </div>
  );
}
