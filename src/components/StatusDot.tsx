import "./StatusDot.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface StatusDotProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Dot color (default "neutral", the muted text color). */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Animate a pulse to signal live activity (default false); off under reduced motion. */
  pulse?: boolean;
  /** Accessible name: the dot becomes role="img" with this aria-label. Without it the dot is aria-hidden (decorative). */
  label?: string;
}

/**
 * An 8px colored dot, an empty span. `class` is merged; other span attributes (id, title, style, data-*) are passed on,
 * except role, aria-label and aria-hidden, which `label` sets; children are not rendered.
 */
export function StatusDot(props: StatusDotProps) {
  const rest = omit(props, "tone", "pulse", "label", "class", "children");
  return (
    <span
      {...rest}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
      class={["ds-status-dot", `ds-status-dot--${props.tone ?? "neutral"}`, props.pulse && "ds-status-dot--pulse", props.class]}
    />
  );
}
