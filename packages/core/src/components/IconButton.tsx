import "./IconButton.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import { cleanClass, hasContent } from "./sanitize";

export type IconButtonVariant = "default" | "primary" | "danger";
export type IconButtonSize = "sm" | "md" | "lg";
export type IconButtonShape = "circle" | "square";

export interface IconButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Colour treatment. Default "default"; any other value reads as "default". */
  variant?: IconButtonVariant;
  /** Square hit area: 32px, 40px or 48px. Default "md"; any other value reads as "md". */
  size?: IconButtonSize;
  /** "circle" is fully rounded; "square" is a rounded rectangle. Default "circle"; any other value reads as "circle". */
  shape?: IconButtonShape;
  /** Only boolean `true` counts. Default false. */
  disabled?: boolean;
  /** The icon (usually an `<Icon>`). Blank or empty children draw nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const variants = ["default", "primary", "danger"] as const;
const sizes = ["sm", "md", "lg"] as const;
const shapes = ["circle", "square"] as const;

/**
 * An icon-only button with a guaranteed square hit area, instead of wrapping an `<Icon>` in a `Button`
 * and hoping its padding fits. Give it an accessible name with `aria-label` (or `aria-labelledby` /
 * `title`) — an icon alone names nothing. Every native button attribute is forwarded; `type` is
 * always "button" and only boolean `true` disables it, so a stray string cannot submit a form or
 * disable it. For a filled, labelled action use `Button` with `shape="circle"`.
 */
export function IconButton(props: IconButtonProps) {
  const rest = omit(props, "variant", "size", "shape", "disabled", "children", "class", "type", "onClick");
  const variant = () => (typeof props.variant === "string" && (variants as readonly string[]).includes(props.variant) ? props.variant : "default");
  const size = () => (typeof props.size === "string" && (sizes as readonly string[]).includes(props.size) ? props.size : "md");
  const shape = () => (typeof props.shape === "string" && (shapes as readonly string[]).includes(props.shape) ? props.shape : "circle");
  return (
    <Show when={hasContent(props.children)}>
      <button
        type="button"
        {...rest}
        disabled={props.disabled === true}
        class={["ds-icon-button", `ds-icon-button--${variant()}`, `ds-icon-button--${size()}`, `ds-icon-button--${shape()}`, cleanClass(props.class)]}
        onClick={(e) => callHandler(props.onClick, e)}
      >
        {props.children}
      </button>
    </Show>
  );
}
