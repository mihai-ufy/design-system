import "./StatusDot.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface StatusDotProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Dot color (default "neutral", the muted text color). An unknown tone reads as "neutral". */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Animate a pulse to signal live activity (default false); off under reduced motion. Only boolean `true` counts. */
  pulse?: boolean;
  /** Accessible name: the dot becomes role="img" with this aria-label. Without it (or with a blank one) the dot is aria-hidden (decorative). */
  label?: string;
}

/**
 * An 8px colored dot, an empty span. `class` is merged; other span attributes (id, title, style, data-*) are passed on,
 * except role, aria-label and aria-hidden, which `label` sets; children are not rendered.
 */
const tones = ["neutral", "info", "success", "warning", "danger"] as const;

export function StatusDot(props: StatusDotProps) {
  const rest = omit(props, "tone", "pulse", "label", "class", "children");
  // An unknown tone has no --ds-dot-color rule, so the dot would render transparent; fall back to neutral.
  const tone = () => ((tones as readonly string[]).includes(props.tone ?? "") ? props.tone : "neutral");
  const labelled = () => typeof props.label === "string" && props.label.trim().length > 0;
  return (
    <span
      {...rest}
      role={labelled() ? "img" : undefined}
      aria-label={labelled() ? props.label : undefined}
      aria-hidden={labelled() ? undefined : "true"}
      class={["ds-status-dot", `ds-status-dot--${tone()}`, props.pulse === true && "ds-status-dot--pulse", props.class]}
    />
  );
}
