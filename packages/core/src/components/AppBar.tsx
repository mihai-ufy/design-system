import "./AppBar.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, cleanString, hasContent } from "./sanitize";

export type AppBarPosition = "static" | "sticky" | "fixed" | "absolute";
export type AppBarColor = "default" | "primary" | "secondary" | "inherit";
export type AppBarVariant = "elevation" | "outlined";

export interface AppBarProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Where the bar sits. Default "static" (in flow); "sticky"/"fixed"/"absolute" pin it to the top edge. Any other value reads as "static". */
  position?: AppBarPosition;
  /** Surface colour. Default "default" (the surface token); "primary" is a filled bar with on-primary text, "secondary" a muted surface, "inherit" transparent with the surrounding text colour. Any other value reads as "default". */
  color?: AppBarColor;
  /** "elevation" shades the bar with a shadow (see `elevation`); "outlined" draws only a bottom border and ignores `elevation`. Default "elevation"; any other value reads as "elevation". */
  variant?: AppBarVariant;
  /** Shadow strength, 0–24 (MUI's scale). Default 4; non-numbers read as 4, non-integers floor, out-of-range values clamp. Ignored by `variant="outlined"`. */
  elevation?: number;
  /** Bar title, drawn as a plain span (not a heading, so it never steals the page's heading order). A blank or non-string title draws nothing. */
  title?: string;
  /** Right-hand actions (buttons, menus, search): pushed to the right edge. Blank or empty actions draw no actions slot. */
  actions?: JSX.Element;
  /** Leading content (menu button, logo, back link) in a start slot that takes the free width. Blank or empty children draw no start slot. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const positions = ["static", "sticky", "fixed", "absolute"] as const;
const colors = ["default", "primary", "secondary", "inherit"] as const;
const variants = ["elevation", "outlined"] as const;

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. As in Button. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value !== "string" ? fallback : (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

/**
 * The top app bar: a `<header>` holding leading content, a title and right-hand actions, the
 * library counterpart of MUI's AppBar (and of the docs site's own navbar, which is not a
 * component). It draws nothing when it has no title, actions or leading content. The default
 * `position="static"` keeps it in flow; pin it with `position="sticky"` (stays put while
 * scrolling, no spacer needed) or `"fixed"`/`"absolute"` (out of flow — reserve the space
 * yourself). For a bottom tab bar use `BottomNavigation` (planned); for a side bar, `Sidebar`.
 */
export function AppBar(props: AppBarProps) {
  const rest = omit(props, "position", "color", "variant", "elevation", "title", "actions", "class", "children");
  const position = () => oneOf(positions, props.position, "static");
  const color = () => oneOf(colors, props.color, "default");
  const variant = () => oneOf(variants, props.variant, "elevation");
  const elevation = () =>
    typeof props.elevation !== "number" || !Number.isFinite(props.elevation)
      ? 4
      : Math.min(24, Math.max(0, Math.floor(props.elevation)));
  /** Shadow step: 0 none, 1–2 small, 3–8 medium, 9–24 large — the only shadows the tokens define. */
  const elevStep = () => (elevation() === 0 ? 0 : elevation() <= 2 ? 1 : elevation() <= 8 ? 2 : 3);
  const title = () => cleanString(props.title);
  return (
    <Show when={hasContent(props.children) || hasContent(props.actions) || title()}>
      <header
        {...rest}
        data-elevation={elevation()}
        class={[
          "ds-appbar",
          `ds-appbar--${position()}`,
          `ds-appbar--${color()}`,
          `ds-appbar--variant-${variant()}`,
          variant() === "elevation" && `ds-appbar--elev-${elevStep()}`,
          cleanClass(props.class),
        ]}
      >
        <Show when={hasContent(props.children)}>
          <div class="ds-appbar__start">{props.children}</div>
        </Show>
        <Show when={title()}>
          <span class="ds-appbar__title">{title()}</span>
        </Show>
        <Show when={hasContent(props.actions)}>
          <div class="ds-appbar__actions">{props.actions}</div>
        </Show>
      </header>
    </Show>
  );
}
