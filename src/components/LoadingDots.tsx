import "./LoadingDots.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface LoadingDotsProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Dot size: 3px, 4px or 6px. Default "md". */
  size?: "sm" | "md" | "lg";
  /**
   * Accessible name of the status element: its `aria-label`, which an `aria-label` attribute can't override.
   * Default "Loading".
   */
  label?: string;
}

/** Three blinking dots in a span with `role="status"` (a `role` attribute can't override it); children are ignored. */
export function LoadingDots(props: LoadingDotsProps) {
  const rest = omit(props, "size", "label", "class", "children");
  return (
    <span {...rest} role="status" aria-label={props.label ?? "Loading"} class={["ds-loading-dots", `ds-loading-dots--${props.size ?? "md"}`, props.class]}>
      <span class="ds-loading-dots__dot" aria-hidden="true" />
      <span class="ds-loading-dots__dot" aria-hidden="true" />
      <span class="ds-loading-dots__dot" aria-hidden="true" />
    </span>
  );
}
