import "./StatusDot.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface StatusDotProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Animate a pulse to signal live activity. */
  pulse?: boolean;
  /** Accessible name; the dot is decorative without it. */
  label?: string;
}

export function StatusDot(props: StatusDotProps) {
  const rest = omit(props, "tone", "pulse", "label", "class", "children");
  return (
    <span
      {...rest}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
      class={`ds-status-dot ds-status-dot--${props.tone ?? "neutral"}${props.pulse ? " ds-status-dot--pulse" : ""} ${props.class ?? ""}`}
    />
  );
}
