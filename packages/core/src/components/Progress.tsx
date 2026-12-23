import "./Progress.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Current value; omit for an indeterminate bar. Clamped to 0…max; NaN reads as 0 and infinities clamp to the ends. */
  value?: number;
  /** Upper bound (`aria-valuemax`). Default 100; a non-finite or non-positive value falls back to 100. */
  max?: number;
  /** Bar color. Default "primary"; any other value reads as "primary". */
  tone?: "primary" | "success" | "danger";
  /** Bar height: 4px, 8px or 12px. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Accessible name. Default "Progress"; a blank name reads as "Progress". */
  label?: string;
  /** Show the percentage next to the bar. Default false; only boolean `true` counts. */
  showValue?: boolean;
}

const sizes = ["sm", "md", "lg"] as const;
const tones = ["primary", "success", "danger"] as const;

/** A usable accessible name: a string with something in it, as given. */
const usableName = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

export function Progress(props: ProgressProps) {
  const rest = omit(props, "value", "max", "tone", "size", "label", "showValue", "class", "children", "aria-label");
  // A non-finite or non-positive max would make every ratio NaN or negative, so fall back to the default.
  const max = () => (Number.isFinite(props.max) && (props.max as number) > 0 ? (props.max as number) : 100);
  // aria-valuenow, the bar and the percentage all read this, so an out-of-range value never
  // reports past its own max.
  const clamped = () => (typeof props.value !== "number" || Number.isNaN(props.value) ? 0 : Math.min(max(), Math.max(0, props.value)));
  const pct = () => (clamped() / max()) * 100;
  // Unknown tones/sizes have no stylesheet rule, so they would draw an invisible bar
  // (no height, no color) under a class nothing styles; read them as the defaults instead.
  const size = () => ((sizes as readonly string[]).includes(props.size ?? "") ? props.size : "md");
  const tone = () => ((tones as readonly string[]).includes(props.tone ?? "") ? props.tone : "primary");
  // `label` wins; a direct `aria-label` still names the bar when `label` is blank or absent.
  const name = () => usableName(props.label) ?? usableName(props["aria-label"]) ?? "Progress";
  return (
    <div {...rest} class={["ds-progress", `ds-progress--${size()}`, `ds-progress--${tone()}`, props.class]}>
      <div
        class={["ds-progress__track", props.value === undefined && "ds-progress__track--indeterminate"]}
        role="progressbar"
        aria-label={name()}
        aria-valuemin={0}
        aria-valuemax={max()}
        aria-valuenow={props.value === undefined ? undefined : clamped()}
      >
        <div class="ds-progress__bar" style={props.value === undefined ? undefined : { width: `${pct()}%` }} />
      </div>
      <Show when={props.showValue === true && props.value !== undefined}>
        <span class="ds-progress__value">{Math.round(pct())}%</span>
      </Show>
    </div>
  );
}
