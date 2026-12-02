import "./Stack.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface StackProps extends JSX.HTMLAttributes<HTMLDivElement> {
  direction?: "row" | "column";
  /** Gap in --ds-space-* steps. */
  gap?: 1 | 2 | 3 | 4 | 5 | 6;
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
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
