import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import "./Button.css";

/**
 * Every native button attribute is forwarded to the `<button>`; `type` defaults to "button" and `class` is added to the
 * component's classes.
 */
export interface ButtonProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "prefix"> {
  /** Visual emphasis. Default "primary". */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Height (`--ds-control-height-*`), padding and, for "lg", font size. Default "md". */
  size?: "sm" | "md" | "lg";
  /** "square" is a rounded rectangle; "pill" is fully rounded; "circle" is a round, square-sized button for icon-only use. Default "square". */
  shape?: "square" | "pill" | "circle";
  /**
   * Shows a spinner before the label, sets aria-busy and ignores presses. The button stays focusable (`aria-disabled`,
   * not `disabled`), so pressing a button that then loads does not drop focus to the page. Default false.
   */
  loading?: boolean;
  /** Content rendered before the label (e.g. an icon). */
  prefix?: JSX.Element;
  /** Content rendered after the label. */
  suffix?: JSX.Element;
  /** Stretch to the width of the container. Default false. */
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

/**
 * A native `<button>`. `disabled` takes it out of the tab order; `aria-disabled="true"` (and `loading`) keep it focusable
 * but inert, so a press runs no onClick, reaches no parent click handler and submits no form: use that for a button that
 * disables itself when pressed (a pager's Next on the last page), so focus is not dropped. With `disabled` too, the
 * button is just disabled (no aria-disabled).
 */
export function Button(props: ButtonProps) {
  const rest = omit(props, ...STYLE_PROPS, "loading", "disabled", "onClick", "aria-disabled");
  const inert = () => !!props.loading || props["aria-disabled"] === "true";
  return (
    <button
      type="button"
      {...rest}
      disabled={props.disabled}
      aria-disabled={inert() && !props.disabled ? "true" : undefined}
      aria-busy={props.loading ? "true" : undefined}
      class={buttonClass(props, props.loading)}
      // Inert: a click (or the Enter that submits its form) does nothing, as on a disabled button.
      onClick={(e) => { if (inert()) { e.preventDefault(); e.stopPropagation(); } else callHandler(props.onClick, e); }}
    >
      <ButtonContent {...props} />
    </button>
  );
}

/** Every native anchor attribute is forwarded to the `<a>`; `class` is added to the component's classes. */
export interface ButtonLinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "prefix" | "shape"> {
  href: string;
  /** As on Button. Default "primary". */
  variant?: ButtonProps["variant"];
  /** As on Button. Default "md". */
  size?: ButtonProps["size"];
  /** As on Button. Default "square". */
  shape?: ButtonProps["shape"];
  /** Content rendered before the label (e.g. an icon). */
  prefix?: JSX.Element;
  /** Content rendered after the label. */
  suffix?: JSX.Element;
  /** Stretch to the width of the container. Default false. */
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
