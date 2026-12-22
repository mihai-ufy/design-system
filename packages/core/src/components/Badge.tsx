import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Badge.css";

export interface BadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Color treatment. Default "neutral". */
  tone?: "neutral" | "info" | "success" | "warning" | "danger" | "solid" | "outline";
  /** Padding and font size. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Monospace font, for versions and counts. Default false. */
  mono?: boolean;
}

export function Badge(props: BadgeProps) {
  const rest = omit(props, "tone", "size", "mono", "class", "children");
  return (
    <span
      {...rest}
      class={["ds-badge", `ds-badge--${props.tone ?? "neutral"}`, `ds-badge--${props.size ?? "md"}`, props.mono && "ds-badge--mono", props.class]}
    >
      {props.children}
    </span>
  );
}
