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

/** The look shared by Button and ButtonLink. */
type ButtonStyle = Pick<ButtonProps, "variant" | "size" | "shape" | "prefix" | "suffix" | "fullWidth" | "children" | "class">;
const STYLE_PROPS = ["variant", "size", "shape", "prefix", "suffix", "fullWidth", "class", "children"] as const;

const buttonClass = (props: ButtonStyle, loading?: boolean) => [
  "ds-btn",
  `ds-btn--${props.variant ?? "primary"}`,
  `ds-btn--${props.size ?? "md"}`,
  `ds-btn--${props.shape ?? "square"}`,
  loading && "ds-btn--loading",
  props.fullWidth && "ds-btn--full",
  props.class,
];

function ButtonContent(props: ButtonStyle & { loading?: boolean }) {
  return <>
    <Show when={props.loading}>
      <span class="ds-btn__spinner" aria-hidden="true" />
    </Show>
    <Show when={props.prefix}><span class="ds-btn__affix">{props.prefix}</span></Show>
    <Show when={props.children}><span class="ds-btn__label">{props.children}</span></Show>
    <Show when={props.suffix}><span class="ds-btn__affix">{props.suffix}</span></Show>
  </>;
}

export function Button(props: ButtonProps) {
  const rest = omit(props, ...STYLE_PROPS, "loading", "disabled");
  return (
    <button
      type="button"
      {...rest}
      disabled={props.disabled || props.loading}
      aria-busy={props.loading ? "true" : undefined}
      class={buttonClass(props, props.loading)}
    >
      <ButtonContent {...props} />
    </button>
  );
}

export interface ButtonLinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "prefix" | "shape"> {
  href: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  shape?: ButtonProps["shape"];
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  fullWidth?: boolean;
}

/**
 * A link (`<a href>`) that looks like a Button: same variants, sizes, shapes and affixes. Use it for navigation
 * styled as a button (a call to action, an icon-only link with `shape="circle"` and an `aria-label`).
 * `target="_blank"` gets `rel="noopener noreferrer"` unless you pass `rel`.
 */
export function ButtonLink(props: ButtonLinkProps) {
  const rest = omit(props, ...STYLE_PROPS, "rel");
  return (
    <a {...rest} rel={props.rel ?? (props.target === "_blank" ? "noopener noreferrer" : undefined)} class={buttonClass(props)}>
      <ButtonContent {...props} />
    </a>
  );
}
