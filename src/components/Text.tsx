import "./Text.css";
import { omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";

export interface TextProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Rendered element. */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "label" | "strong" | "em";
  /** Font size token (default "md"). "inherit" keeps the size and line height of the surrounding text. */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "inherit";
  /** Default "regular". "inherit" keeps the weight of the surrounding text. */
  weight?: "regular" | "medium" | "semibold" | "inherit";
  /** Default "default". The status colors use the `--ds-*-text` tokens, readable on light and dark backgrounds. */
  color?: "default" | "muted" | "primary" | "danger" | "success" | "warning";
  /** Single line with ellipsis. */
  truncate?: boolean;
  mono?: boolean;
}

export function Text(props: TextProps) {
  const rest = omit(props, "as", "size", "weight", "color", "truncate", "mono", "class", "children");
  const size = () => props.size ?? "md";
  const weight = () => props.weight ?? "regular";
  return (
    <Dynamic
      component={props.as ?? "p"}
      {...rest}
      class={["ds-text", size() === "inherit" ? "ds-text--size-inherit" : `ds-text--${size()}`, weight() === "inherit" ? "ds-text--weight-inherit" : `ds-text--${weight()}`, `ds-text--${props.color ?? "default"}`, props.truncate && "ds-text--truncate", props.mono && "ds-text--mono", props.class]}
    >
      {props.children}
    </Dynamic>
  );
}
