import "./Spinner.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface SpinnerProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Spinner size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Spinner color. Default "muted"; any other value reads as "muted". */
  color?: "muted" | "primary" | "current";
  /** Accessible name announced to assistive tech. A blank name reads as "Loading". */
  label?: string;
  /**
   * Determinate progress, 0–100 (CircularProgress). Presence switches the spinner from a rotating
   * indeterminate arc to a track with a fixed arc and a percentage label; values are clamped to
   * 0–100, NaN reads as 0 and infinities clamp to the ends. Omit for indeterminate.
   */
  value?: number;
  /** Show the percentage label beside the ring in determinate mode. Default true; only an explicit `false` hides it, and it never draws in indeterminate mode. */
  showValue?: boolean;
}

const sizes = ["sm", "md", "lg"] as const;

/** A usable accessible name: a string with something in it, as given. */
const usableName = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

export function Spinner(props: SpinnerProps) {
  const rest = omit(props, "size", "color", "label", "value", "showValue", "class", "children", "aria-label");
  // Unknown sizes/colors have no stylesheet rule, so they would draw at the fallback size in the
  // default color under a class nothing styles; read them as the defaults instead.
  const size = () => ((sizes as readonly string[]).includes(props.size ?? "") ? props.size : "md");
  const color = () => (props.color === "primary" || props.color === "current" ? props.color : undefined);
  // `label` wins; a direct `aria-label` still names the spinner when `label` is blank or absent.
  const name = () => usableName(props.label) ?? usableName(props["aria-label"]) ?? "Loading";
  // A determinate spinner reports a clamped value, so an out-of-range value never reports past 100.
  const determinate = () => props.value !== undefined;
  const clamped = () => (typeof props.value !== "number" || Number.isNaN(props.value) ? 0 : Math.min(100, Math.max(0, props.value)));
  return (
    <span
      {...rest}
      role={determinate() ? "progressbar" : "status"}
      aria-label={name()}
      aria-valuemin={determinate() ? 0 : undefined}
      aria-valuemax={determinate() ? 100 : undefined}
      aria-valuenow={determinate() ? clamped() : undefined}
      class={["ds-spinner", `ds-spinner--${size()}`, color() && `ds-spinner--${color()}`, determinate() && "ds-spinner--determinate", props.class]}
    >
      <svg class="ds-spinner__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
        <circle class="ds-spinner__track" cx="12" cy="12" r="9.5" />
        <circle
          class="ds-spinner__arc"
          cx="12"
          cy="12"
          r="9.5"
          pathLength={determinate() ? 100 : 60}
          style={determinate() ? { "stroke-dasharray": `${clamped()} 100` } : undefined}
        />
      </svg>
      <Show when={determinate() && props.showValue !== false}>
        <span class="ds-spinner__value" aria-hidden="true">{Math.round(clamped())}%</span>
      </Show>
    </span>
  );
}
