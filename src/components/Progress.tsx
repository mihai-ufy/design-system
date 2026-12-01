import "./Progress.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Current value; omit for an indeterminate bar. */
  value?: number;
  max?: number;
  tone?: "primary" | "success" | "danger";
  size?: "sm" | "md" | "lg";
  /** Accessible name. */
  label?: string;
  /** Show the percentage next to the bar. */
  showValue?: boolean;
}

export function Progress(props: ProgressProps) {
  const rest = omit(props, "value", "max", "tone", "size", "label", "showValue", "class", "children");
  const max = () => props.max ?? 100;
  const pct = () => Math.min(100, Math.max(0, ((props.value ?? 0) / max()) * 100));
  return (
    <div {...rest} class={`ds-progress ds-progress--${props.size ?? "md"} ds-progress--${props.tone ?? "primary"} ${props.class ?? ""}`}>
      <div
        class={`ds-progress__track${props.value === undefined ? " ds-progress__track--indeterminate" : ""}`}
        role="progressbar"
        aria-label={props.label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={max()}
        aria-valuenow={props.value === undefined ? undefined : props.value}
      >
        <div class="ds-progress__bar" style={props.value === undefined ? undefined : { width: `${pct()}%` }} />
      </div>
      <Show when={props.showValue && props.value !== undefined}>
        <span class="ds-progress__value">{Math.round(pct())}%</span>
      </Show>
    </div>
  );
}
