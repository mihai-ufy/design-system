import "./Capacity.css";
import { omit, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface CapacityProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Used amount, 0 to max; clamped into that range for `aria-valuenow` and the filled segments. */
  value: number;
  /** Total capacity (`aria-valuemax`). Default 100. */
  max?: number;
  /** Number of segments; value / max of them are filled, rounded to the nearest. Default 10. */
  segments?: number;
  /** Accessible name of the meter: its `aria-label`, which an `aria-label` attribute can't override. Default "Capacity". */
  label?: string;
}

/**
 * A `role="meter"` row of segments (a `role` attribute can't override it; children are ignored), primary below 70%
 * of max, warning from 70% and danger from 90%. `class` and other div attributes go on the root.
 */
export function Capacity(props: CapacityProps) {
  const rest = omit(props, "value", "max", "segments", "label", "class", "children");
  const max = () => props.max ?? 100;
  const n = () => props.segments ?? 10;
  const clamped = () => Math.min(max(), Math.max(0, props.value));
  const filled = () => Math.round((clamped() / max()) * n());
  const ratio = () => props.value / max();
  const tone = () => (ratio() >= 0.9 ? "danger" : ratio() >= 0.7 ? "warning" : "ok");
  return (
    <div
      {...rest}
      role="meter"
      aria-label={props.label ?? "Capacity"}
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={clamped()}
      class={["ds-capacity", `ds-capacity--${tone()}`, props.class]}
    >
      <For each={Array.from({ length: n() }, (_, i) => i)}>
        {(i) => <span class={["ds-capacity__seg", i < filled() && "ds-capacity__seg--on"]} />}
      </For>
    </div>
  );
}
