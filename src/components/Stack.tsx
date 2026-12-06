import "./Stack.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

/**
 * A flex div with a gap. `class` is merged; an object `style` is merged with the `--ds-stack-gap` variable; other div
 * attributes (id, role, aria-*, data-*, handlers) are passed on.
 */
export interface StackProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Main axis. Default "column". */
  direction?: "row" | "column";
  /** Space between children, a step of the --ds-space-* scale (sets --ds-stack-gap to var(--ds-space-N)). Default 3. */
  gap?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Cross-axis alignment (align-items). Default "stretch". */
  align?: "start" | "center" | "end" | "stretch";
  /** Main-axis distribution (justify-content; "between" is space-between). Default "start". */
  justify?: "start" | "center" | "end" | "between";
  /** Let children wrap onto new lines (flex-wrap: wrap). Default false. */
  wrap?: boolean;
}

export function Stack(props: StackProps) {
  const rest = omit(props, "direction", "gap", "align", "justify", "wrap", "class", "children");
  return (
    <div
      {...rest}
      class={["ds-stack", `ds-stack--${props.direction ?? "column"}`, `ds-stack--align-${props.align ?? "stretch"}`, `ds-stack--justify-${props.justify ?? "start"}`, props.wrap && "ds-stack--wrap", props.class]}
      style={{ "--ds-stack-gap": `var(--ds-space-${props.gap ?? 3})`, ...(typeof props.style === "object" ? props.style : {}) }}
    >
      {props.children}
    </div>
  );
}
