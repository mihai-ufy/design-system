import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Button.css";

export interface ButtonProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "prefix"> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  /** "square" is the default rounded rectangle; "pill" is fully rounded; "circle" is for icon-only buttons. */
  shape?: "square" | "pill" | "circle";
  /** Shows a spinner, sets aria-busy and blocks interaction. */
  loading?: boolean;
  /** Content rendered before the label (e.g. an icon). */
  prefix?: JSX.Element;
  /** Content rendered after the label. */
  suffix?: JSX.Element;
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
}

export function Button(props: ButtonProps) {
  const rest = omit(props, "variant", "size", "shape", "loading", "prefix", "suffix", "fullWidth", "class", "children", "disabled");
  return (
    <button
      type="button"
      {...rest}
      disabled={props.disabled || props.loading}
      aria-busy={props.loading ? "true" : undefined}
      class={[
        "ds-btn",
        `ds-btn--${props.variant ?? "primary"}`,
        `ds-btn--${props.size ?? "md"}`,
        `ds-btn--${props.shape ?? "square"}`,
        props.loading && "ds-btn--loading",
        props.fullWidth && "ds-btn--full",
        props.class,
      ]}
    >
      <Show when={props.loading}>
        <span class="ds-btn__spinner" aria-hidden="true" />
      </Show>
      <Show when={props.prefix}><span class="ds-btn__affix">{props.prefix}</span></Show>
      <Show when={props.children}><span class="ds-btn__label">{props.children}</span></Show>
      <Show when={props.suffix}><span class="ds-btn__affix">{props.suffix}</span></Show>
    </button>
  );
}
