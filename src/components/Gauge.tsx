import "./Gauge.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface GaugeProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Value from 0 to max (aria-valuenow); values outside are clamped, NaN reads as 0 and infinities clamp to the ends. */
  value: number;
  /** Upper bound (aria-valuemax); the lower bound is always 0. Defaults to 100; a non-finite or non-positive value falls back to 100. */
  max?: number;
  /** Arc color. Defaults to "primary"; any other value reads as "primary". */
  tone?: "primary" | "success" | "danger";
  /** Ring size: 40px, 64px or 96px. Defaults to "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Accessible name (aria-label); not shown. Defaults to "Gauge"; a blank name reads as "Gauge". */
  label?: string;
  /** Show the percentage of max, rounded, in the center (not the value itself). Defaults to true. */
  showValue?: boolean;
}

export function Gauge(props: GaugeProps) {
  const rest = omit(props, "value", "max", "tone", "size", "label", "showValue", "class", "children", "aria-label");
  // A non-finite or non-positive max would make every ratio NaN or negative and aria-valuemax unreadable,
  // so fall back to the default.
  const max = () => (Number.isFinite(props.max) && (props.max as number) > 0 ? (props.max as number) : 100);
  // aria-valuenow, the arc and the number all read this, so an out-of-range value never reports past its own max.
  const clamped = () => (typeof props.value !== "number" || Number.isNaN(props.value) ? 0 : Math.min(max(), Math.max(0, props.value)));
  const pct = () => (clamped() / max()) * 100;
  // Unknown tones/sizes have no stylesheet rule, so they would draw an uncoloured arc or at the fallback
  // size under a class nothing styles; read them as the defaults instead.
  const tone = () => (props.tone === "success" || props.tone === "danger" ? props.tone : "primary");
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const name = () => (typeof props.label === "string" && props.label.trim().length > 0 ? props.label : "Gauge");
  return (
    <div
      {...rest}
      role="meter"
      aria-label={name()}
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={clamped()}
      class={["ds-gauge", `ds-gauge--${size()}`, `ds-gauge--${tone()}`, props.class]}
    >
      <svg class="ds-gauge__svg" viewBox="0 0 36 36" fill="none" stroke-width="3" stroke-linecap="round" aria-hidden="true">
        <circle class="ds-gauge__track" cx="18" cy="18" r="15" />
        <circle class="ds-gauge__arc" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray={`${pct()} 100`} />
      </svg>
      <Show when={props.showValue !== false}>
        <span class="ds-gauge__value">{Math.round(pct())}</span>
      </Show>
    </div>
  );
}
