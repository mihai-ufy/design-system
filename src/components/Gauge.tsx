import "./Gauge.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface GaugeProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Value from 0 to max (aria-valuenow); values outside are clamped. */
  value: number;
  /** Upper bound (aria-valuemax); the lower bound is always 0. Defaults to 100. */
  max?: number;
  /** Arc color. Defaults to "primary". */
  tone?: "primary" | "success" | "danger";
  /** Ring size: 40px, 64px or 96px. Defaults to "md". */
  size?: "sm" | "md" | "lg";
  /** Accessible name (aria-label); not shown. Defaults to "Gauge". */
  label?: string;
  /** Show the percentage of max, rounded, in the center (not the value itself). Defaults to true. */
  showValue?: boolean;
}

export function Gauge(props: GaugeProps) {
  const rest = omit(props, "value", "max", "tone", "size", "label", "showValue", "class", "children");
  const max = () => props.max ?? 100;
  const pct = () => Math.min(100, Math.max(0, (props.value / max()) * 100));
  return (
    <div
      {...rest}
      role="meter"
      aria-label={props.label ?? "Gauge"}
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={Math.min(max(), Math.max(0, props.value))}
      class={["ds-gauge", `ds-gauge--${props.size ?? "md"}`, `ds-gauge--${props.tone ?? "primary"}`, props.class]}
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
