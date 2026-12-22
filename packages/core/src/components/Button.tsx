import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import "./Button.css";

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value !== "string" ? fallback : (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

const variants = ["primary", "secondary", "ghost", "danger"] as const;
const sizes = ["sm", "md", "lg"] as const;
const shapes = ["square", "pill", "circle"] as const;
const types = ["button", "submit", "reset"] as const;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped. Tabs and newlines are stripped and leading
 * C0 controls/spaces ignored first, as the URL parser does, so `java\tscript:` does not slip past.
 * As in Card, ContextCard and Item.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/**
 * Every native button attribute is forwarded to the `<button>`; `type` defaults to "button" and `class` is added to the
 * component's classes. Unknown `variant`, `size`, `shape` or `type` read as the defaults, and only boolean `true`
 * counts for `loading`, `fullWidth` and `disabled`, so a stray string draws a styled, inert-safe button instead of
 * an unstyled one (an unknown `type` would otherwise submit its form).
 */
export interface ButtonProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "prefix"> {
  /** Visual emphasis. Default "primary"; any other value reads as "primary". */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Height (`--ds-control-height-*`), padding and, for "lg", font size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** "square" is a rounded rectangle; "pill" is fully rounded; "circle" is a round, square-sized button for icon-only use. Default "square"; any other value reads as "square". */
  shape?: "square" | "pill" | "circle";
  /**
   * Shows a spinner before the label, sets aria-busy and ignores presses. The button stays focusable (`aria-disabled`,
   * not `disabled`), so pressing a button that then loads does not drop focus to the page. Default false; only
   * boolean `true` counts.
   */
  loading?: boolean;
  /** Content rendered before the label (e.g. an icon). */
  prefix?: JSX.Element;
  /** Content rendered after the label. */
  suffix?: JSX.Element;
  /** Stretch to the width of the container. Default false; only boolean `true` counts. */
  fullWidth?: boolean;
}

/** The look shared by Button and ButtonLink. */
type ButtonStyle = Pick<ButtonProps, "variant" | "size" | "shape" | "prefix" | "suffix" | "fullWidth" | "children" | "class">;
const STYLE_PROPS = ["variant", "size", "shape", "prefix", "suffix", "fullWidth", "class", "children"] as const;

const buttonClass = (props: { variant: string; size: string; shape: string; fullWidth?: boolean; class?: ButtonProps["class"] }, loading?: boolean) => [
  "ds-btn",
  `ds-btn--${props.variant}`,
  `ds-btn--${props.size}`,
  `ds-btn--${props.shape}`,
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
  const rest = omit(props, ...STYLE_PROPS, "loading", "disabled", "onClick", "aria-disabled", "type");
  const variant = () => oneOf(variants, props.variant, "primary");
  const size = () => oneOf(sizes, props.size, "md");
  const shape = () => oneOf(shapes, props.shape, "square");
  const type = () => oneOf(types, props.type, "button");
  const isLoading = () => props.loading === true;
  const isDisabled = () => props.disabled === true;
  const inert = () => isLoading() || String(props["aria-disabled"]) === "true";
  return (
    <button
      type={type()}
      {...rest}
      disabled={isDisabled()}
      aria-disabled={inert() && !isDisabled() ? "true" : undefined}
      aria-busy={isLoading() ? "true" : undefined}
      class={buttonClass({ variant: variant(), size: size(), shape: shape(), fullWidth: props.fullWidth === true, class: props.class }, isLoading())}
      // Inert: a click (or the Enter that submits its form) does nothing, as on a disabled button.
      onClick={(e) => { if (inert()) { e.preventDefault(); e.stopPropagation(); } else callHandler(props.onClick, e); }}
    >
      <ButtonContent {...props} loading={isLoading()} />
    </button>
  );
}

/** Every native anchor attribute is forwarded to the `<a>`; `class` is added to the component's classes. */
export interface ButtonLinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "prefix" | "shape"> {
  /** Link target. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href draws no `href`, so it navigates nowhere. */
  href: string;
  /** As on Button. Default "primary"; any other value reads as "primary". */
  variant?: ButtonProps["variant"];
  /** As on Button. Default "md"; any other value reads as "md". */
  size?: ButtonProps["size"];
  /** As on Button. Default "square"; any other value reads as "square". */
  shape?: ButtonProps["shape"];
  /** Content rendered before the label (e.g. an icon). */
  prefix?: JSX.Element;
  /** Content rendered after the label. */
  suffix?: JSX.Element;
  /** Stretch to the width of the container. Default false; only boolean `true` counts. */
  fullWidth?: boolean;
}

/**
 * A link (`<a href>`) that looks like a Button: same variants, sizes, shapes and affixes. Use it for navigation
 * styled as a button (a call to action, an icon-only link with `shape="circle"` and an `aria-label`).
 * `target="_blank"` gets `rel="noopener noreferrer"` unless you pass a non-blank `rel`.
 */
export function ButtonLink(props: ButtonLinkProps) {
  const rest = omit(props, ...STYLE_PROPS, "rel", "href", "target");
  const variant = () => oneOf(variants, props.variant, "primary");
  const size = () => oneOf(sizes, props.size, "md");
  const shape = () => oneOf(shapes, props.shape, "square");
  /** A blank target draws no target attribute; a non-blank one is trimmed, so `" _blank "` still gets the guard below. */
  const target = () => (typeof props.target === "string" && props.target.trim() ? props.target.trim() : undefined);
  const rel = () =>
    typeof props.rel === "string" && props.rel.trim() ? props.rel : target() === "_blank" ? "noopener noreferrer" : undefined;
  return (
    <a {...rest} href={safeHref(props.href)} target={target()} rel={rel()}
      class={buttonClass({ variant: variant(), size: size(), shape: shape(), fullWidth: props.fullWidth === true, class: props.class })}>
      <ButtonContent {...props} />
    </a>
  );
}
