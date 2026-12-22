import "./Separator.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

/**
 * A class value with no degenerate entries: a non-blank string, or an array (the form
 * ItemSeparator and SidebarSeparator pass) with its non-string/blank entries dropped.
 * A number such as `class={123}` draws no class at all.
 */
function cleanClass(value: unknown): string | string[] | undefined {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const cleaned: string[] = [];
    for (const entry of value) {
      const c = cleanClass(entry);
      if (typeof c === "string") cleaned.push(c);
      else if (c) cleaned.push(...c);
    }
    return cleaned.length ? cleaned : undefined;
  }
  return undefined;
}

/** A non-blank string, or undefined: blank/non-string `id`, `title` and `aria-label` draw nothing. */
const usable = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** `class` is merged; other div attributes (aria-label, id, style, data-*) are passed on; children are not rendered. */
export interface SeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** A full-width 1px line, or a 1px line that stretches to the height of a flex row. Default "horizontal"; any other value reads as "horizontal". */
  orientation?: "horizontal" | "vertical";
  /**
   * Purely visual (role="none"). Set false for a semantic separator (role="separator", plus aria-orientation="vertical"
   * when vertical). Default true; only the boolean `false` counts, so `decorative="false"` stays decorative.
   */
  decorative?: boolean;
}

/** A 1px divider line in the border color, an empty div. */
export function Separator(props: SeparatorProps) {
  const rest = omit(props, "orientation", "decorative", "class", "children");
  // Unknown orientations have no stylesheet rule, so they would draw an unstyled,
  // invisible div (auto x auto); read them as the default, like ButtonGroupSeparator.
  const orientation = (): "horizontal" | "vertical" =>
    props.orientation === "vertical" ? "vertical" : "horizontal";
  const semantic = () => props.decorative === false;
  return (
    <div
      {...rest}
      // Explicit after `rest`: a forwarded `role`/`aria-orientation`/`id`/`title`/`aria-label`
      // never overrides the computed ones, and a blank or non-string one draws nothing.
      // A decorative separator carries no accessible name, so `aria-label` only counts when semantic.
      role={semantic() ? "separator" : "none"}
      aria-orientation={semantic() && orientation() === "vertical" ? "vertical" : undefined}
      aria-label={semantic() ? usable(props["aria-label"]) : undefined}
      id={usable(props.id)}
      title={usable(props.title)}
      data-orientation={orientation()}
      class={["ds-separator", `ds-separator--${orientation()}`, cleanClass(props.class)]}
    />
  );
}
