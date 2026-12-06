import "./Separator.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

/** `class` is merged; other div attributes (aria-label, id, style, data-*) are passed on; children are not rendered. */
export interface SeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** A full-width 1px line, or a 1px line that stretches to the height of a flex row. Default "horizontal". */
  orientation?: "horizontal" | "vertical";
  /**
   * Purely visual (role="none"). Set false for a semantic separator (role="separator", plus aria-orientation="vertical"
   * when vertical). Default true.
   */
  decorative?: boolean;
}

/** A 1px divider line in the border color, an empty div. */
export function Separator(props: SeparatorProps) {
  const rest = omit(props, "orientation", "decorative", "class", "children");
  const orientation = () => props.orientation ?? "horizontal";
  const semantic = () => props.decorative === false;
  return (
    <div
      {...rest}
      role={semantic() ? "separator" : "none"}
      aria-orientation={semantic() && orientation() === "vertical" ? "vertical" : undefined}
      data-orientation={orientation()}
      class={["ds-separator", `ds-separator--${orientation()}`, props.class]}
    />
  );
}
