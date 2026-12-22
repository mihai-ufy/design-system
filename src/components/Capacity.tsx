import "./Capacity.css";
import { omit, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface CapacityProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Used amount, 0 to max; clamped into that range for `aria-valuenow` and the filled segments. NaN reads as 0, infinities clamp to the ends. */
  value: number;
  /** Total capacity (`aria-valuemax`). Default 100; a non-finite or non-positive value falls back to 100. */
  max?: number;
  /** Number of segments; value / max of them are filled, rounded to the nearest. Default 10; a non-finite value below 1 falls back to 10, fractional values round down, and more than 100 reads as 100. */
  segments?: number;
  /** Accessible name of the meter: its `aria-label`, which an `aria-label` attribute can't override. Default "Capacity"; a blank or non-string name reads as "Capacity". */
  label?: string;
}

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}`). As in Modal. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/**
 * A `role="meter"` row of segments (a `role` attribute can't override it; children are ignored), primary below 70%
 * of max, warning from 70% and danger from 90%. `class` and other div attributes go on the root.
 */
export function Capacity(props: CapacityProps) {
  const rest = omit(props, "value", "max", "segments", "label", "class", "children", "aria-label");
  // A non-finite or non-positive max would make every ratio NaN or negative, so fall back to the default.
  const max = () => (Number.isFinite(props.max) && (props.max as number) > 0 ? (props.max as number) : 100);
  // Cap the count: an unbounded segments value would render one DOM node per segment.
  const n = () => {
    const s = props.segments ?? 10;
    return Number.isFinite(s) && s >= 1 ? Math.min(100, Math.floor(s)) : 10;
  };
  // A non-number value (undefined, null, "30", true) coerced through Math.max would leak NaN into aria-valuenow.
  const clamped = () => (typeof props.value !== "number" || Number.isNaN(props.value) ? 0 : Math.min(max(), Math.max(0, props.value)));
  // A blank or non-string name would leave the meter unnamed; read it as the default instead.
  const name = () => (typeof props.label === "string" && props.label.trim() ? props.label : "Capacity");
  const filled = () => Math.round((clamped() / max()) * n());
  // The tone follows the clamped value, so out-of-range values read as the end they clamp to.
  const tone = () => {
    const ratio = clamped() / max();
    return ratio >= 0.9 ? "danger" : ratio >= 0.7 ? "warning" : "ok";
  };
  return (
    <div
      {...rest}
      role="meter"
      aria-label={name()}
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={clamped()}
      class={["ds-capacity", `ds-capacity--${tone()}`, cleanClass(props.class)]}
    >
      <For each={Array.from({ length: n() }, (_, i) => i)}>
        {(i) => <span class={["ds-capacity__seg", i < filled() && "ds-capacity__seg--on"]} />}
      </For>
    </div>
  );
}
