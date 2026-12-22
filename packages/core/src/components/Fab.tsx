import "./Fab.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { callHandler } from "./callHandler";
import { cleanClass, hasContent } from "./sanitize";

export type FabVariant = "circular" | "rounded" | "extended";
export type FabColor = "primary" | "secondary" | "default";
export type FabSize = "sm" | "md" | "lg";

export interface FabProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shape: "circular" is a round icon button, "rounded" the same with soft corners, "extended" a pill that also carries a label. Default "circular"; any other value reads as "circular". */
  variant?: FabVariant;
  /** Colour treatment. Default "primary"; any other value reads as "primary". */
  color?: FabColor;
  /** Square hit area for circular/rounded (40, 56 or 64px), and the height for "extended". Default "md"; any other value reads as "md". */
  size?: FabSize;
  /** Only boolean `true` counts. Drops the elevation shadow. Default false. */
  disableElevation?: boolean;
  /** Only boolean `true` counts. Default false. */
  disabled?: boolean;
  /** The icon (usually an `<Icon>`), plus a label span for `variant="extended"`. Blank or empty children draw nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const variants = ["circular", "rounded", "extended"] as const;
const colors = ["primary", "secondary", "default"] as const;
const sizes = ["sm", "md", "lg"] as const;

/**
 * A floating action button: a prominent, elevated action (usually one icon, a label
 * when `variant="extended"`) that sits above the content it acts on. Unlike
 * `IconButton` it is filled and large (40/56/64px, MUI's sizes), and unlike
 * `SpeedDial` it does nothing on its own — the action runs on press. Placement
 * (typically fixed in a corner) is the host's job, with `class` or `style`;
 * `Fab` itself stays in flow. Every native button attribute is forwarded;
 * `type` is always "button" and only boolean `true` disables or flattens it,
 * so a stray string cannot submit a form or mute it. Give an icon-only `Fab`
 * an accessible name with `aria-label`.
 */
export function Fab(props: FabProps) {
  const rest = omit(props, "variant", "color", "size", "disableElevation", "disabled", "children", "class", "type", "onClick");
  const variant = () => (typeof props.variant === "string" && (variants as readonly string[]).includes(props.variant) ? props.variant : "circular");
  const color = () => (typeof props.color === "string" && (colors as readonly string[]).includes(props.color) ? props.color : "primary");
  const size = () => (typeof props.size === "string" && (sizes as readonly string[]).includes(props.size) ? props.size : "md");
  return (
    <Show when={hasContent(props.children)}>
      <button
        type="button"
        {...rest}
        disabled={props.disabled === true}
        class={[
          "ds-fab",
          `ds-fab--${color()}`,
          `ds-fab--${size()}`,
          `ds-fab--${variant()}`,
          props.disableElevation === true && "ds-fab--flat",
          cleanClass(props.class),
        ]}
        onClick={(e) => callHandler(props.onClick, e)}
      >
        {props.children}
      </button>
    </Show>
  );
}
