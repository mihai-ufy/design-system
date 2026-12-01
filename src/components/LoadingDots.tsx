import "./LoadingDots.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface LoadingDotsProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  /** Accessible name announced to assistive tech. */
  label?: string;
}

export function LoadingDots(props: LoadingDotsProps) {
  const rest = omit(props, "size", "label", "class", "children");
  return (
    <span {...rest} role="status" aria-label={props.label ?? "Loading"} class={`ds-loading-dots ds-loading-dots--${props.size ?? "md"} ${props.class ?? ""}`}>
      <span class="ds-loading-dots__dot" aria-hidden="true" />
      <span class="ds-loading-dots__dot" aria-hidden="true" />
      <span class="ds-loading-dots__dot" aria-hidden="true" />
    </span>
  );
}
