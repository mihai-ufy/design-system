import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button(props: ButtonProps) {
  const rest = omit(props, "variant", "size", "class", "children");
  return (
    <button
      type="button"
      {...rest}
      class={`ds-btn ds-btn--${props.variant ?? "primary"} ds-btn--${props.size ?? "md"} ${props.class ?? ""}`}
    >
      {props.children}
    </button>
  );
}
