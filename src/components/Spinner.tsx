import "./Spinner.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface SpinnerProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  color?: "muted" | "primary" | "current";
  /** Accessible name announced to assistive tech. */
  label?: string;
}

export function Spinner(props: SpinnerProps) {
  const rest = omit(props, "size", "color", "label", "class", "children");
  return (
    <span
      {...rest}
      role="status"
      aria-label={props.label ?? "Loading"}
      class={`ds-spinner ds-spinner--${props.size ?? "md"} ${props.color && props.color !== "muted" ? `ds-spinner--${props.color}` : ""} ${props.class ?? ""}`}
    >
      <svg class="ds-spinner__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
        <circle class="ds-spinner__track" cx="12" cy="12" r="9.5" />
        <circle class="ds-spinner__arc" cx="12" cy="12" r="9.5" pathLength="60" />
      </svg>
    </span>
  );
}
