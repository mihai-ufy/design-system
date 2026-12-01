import "./Separator.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface SeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Purely visual (role="none"). Set false for a semantic separator (role="separator"). */
  decorative?: boolean;
}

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
      class={`ds-separator ds-separator--${orientation()} ${props.class ?? ""}`.trim()}
    />
  );
}
