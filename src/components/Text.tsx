import "./Text.css";
import { omit } from "solid-js";
import { Dynamic } from "@solidjs/web";
import type { JSX } from "@solidjs/web";

export interface TextProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Rendered element. */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "label" | "strong" | "em";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  weight?: "regular" | "medium" | "semibold";
  color?: "default" | "muted" | "primary" | "danger" | "success";
  /** Single line with ellipsis. */
  truncate?: boolean;
  mono?: boolean;
}

export function Text(props: TextProps) {
  const rest = omit(props, "as", "size", "weight", "color", "truncate", "mono", "class", "children");
  return (
    <Dynamic
      component={props.as ?? "p"}
      {...rest}
      class={`ds-text ds-text--${props.size ?? "md"} ds-text--${props.weight ?? "regular"} ds-text--${props.color ?? "default"}${props.truncate ? " ds-text--truncate" : ""}${props.mono ? " ds-text--mono" : ""} ${props.class ?? ""}`}
    >
      {props.children}
    </Dynamic>
  );
}
