import "./Spinner.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface SpinnerProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Spinner size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Spinner color. Default "muted"; any other value reads as "muted". */
  color?: "muted" | "primary" | "current";
  /** Accessible name announced to assistive tech. A blank name reads as "Loading". */
  label?: string;
}

const sizes = ["sm", "md", "lg"] as const;

/** A usable accessible name: a string with something in it, as given. */
const usableName = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

export function Spinner(props: SpinnerProps) {
  const rest = omit(props, "size", "color", "label", "class", "children", "aria-label");
  // Unknown sizes/colors have no stylesheet rule, so they would draw at the fallback size in the
  // default color under a class nothing styles; read them as the defaults instead.
  const size = () => ((sizes as readonly string[]).includes(props.size ?? "") ? props.size : "md");
  const color = () => (props.color === "primary" || props.color === "current" ? props.color : undefined);
  // `label` wins; a direct `aria-label` still names the spinner when `label` is blank or absent.
  const name = () => usableName(props.label) ?? usableName(props["aria-label"]) ?? "Loading";
  return (
    <span
      {...rest}
      role="status"
      aria-label={name()}
      class={["ds-spinner", `ds-spinner--${size()}`, color() && `ds-spinner--${color()}`, props.class]}
    >
      <svg class="ds-spinner__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
        <circle class="ds-spinner__track" cx="12" cy="12" r="9.5" />
        <circle class="ds-spinner__arc" cx="12" cy="12" r="9.5" pathLength="60" />
      </svg>
    </span>
  );
}
