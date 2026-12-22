import "./Toolbar.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, hasContent } from "./sanitize";

export type ToolbarVariant = "regular" | "dense";

export interface ToolbarProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Height: "regular" is 56px (64px from the 640px breakpoint), "dense" a flat 48px. Default "regular"; any other value reads as "regular". */
  variant?: ToolbarVariant;
  /** Only boolean `true` counts. Drops the horizontal gutter padding (16px, 24px from 640px), so the content runs edge to edge. Default false. */
  disableGutters?: boolean;
  /** Leading content, a spacer and trailing actions: the row aligns them on one centre line. Blank or empty children draw nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. As in Button. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value === "string" && (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

/**
 * The inner bar of an app bar or drawer, and a sized action row on its own: a flex row
 * vertically centred on a 56px (64px from 640px) line — 48px when `variant="dense"` — with
 * horizontal gutters that `disableGutters` drops. It draws no surface, shadow or border of
 * its own; the host (`AppBar`, `Drawer`, a plain surface) supplies those, as in MUI. To push
 * trailing actions right, put a flex-growing spacer between the leading and trailing content.
 * Degenerate props read as defaults: an unknown `variant` is `"regular"`, only boolean `true`
 * disables the gutters, and blank children draw nothing.
 */
export function Toolbar(props: ToolbarProps) {
  const rest = omit(props, "variant", "disableGutters", "class", "children");
  const variant = () => oneOf(["regular", "dense"] as const, props.variant, "regular");
  return (
    <Show when={hasContent(props.children)}>
      <div
        {...rest}
        class={[
          "ds-toolbar",
          `ds-toolbar--${variant()}`,
          props.disableGutters === true && "ds-toolbar--no-gutters",
          cleanClass(props.class),
        ]}
      >
        {props.children}
      </div>
    </Show>
  );
}
