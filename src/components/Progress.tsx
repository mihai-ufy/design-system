import "./Progress.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Current value; omit for an indeterminate bar. Clamped to 0…max; NaN reads as 0 and infinities clamp to the ends. */
  value?: number;
  /** Upper bound (`aria-valuemax`). Default 100; a non-finite or non-positive value falls back to 100. */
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
  // A non-finite or non-positive max would make every ratio NaN or negative, so fall back to the default.
  const max = () => (Number.isFinite(props.max) && (props.max as number) > 0 ? (props.max as number) : 100);
  // aria-valuenow, the bar and the percentage all read this, so an out-of-range value never
  // reports past its own max.
  const clamped = () => (Number.isNaN(props.value as number) ? 0 : Math.min(max(), Math.max(0, props.value as number)));
  const pct = () => (clamped() / max()) * 100;
  return (
    <div {...rest} class={["ds-progress", `ds-progress--${props.size ?? "md"}`, `ds-progress--${props.tone ?? "primary"}`, props.class]}>
      <div
        class={["ds-progress__track", props.value === undefined && "ds-progress__track--indeterminate"]}
        role="progressbar"
        aria-label={props.label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={max()}
        aria-valuenow={props.value === undefined ? undefined : clamped()}
      >
        <div class="ds-progress__bar" style={props.value === undefined ? undefined : { width: `${pct()}%` }} />
      </div>
      <Show when={props.showValue && props.value !== undefined}>
        <span class="ds-progress__value">{Math.round(pct())}%</span>
      </Show>
    </div>
  );
}
