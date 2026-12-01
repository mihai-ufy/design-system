import { splitProps, type JSX } from "solid-js";

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["variant", "size", "class", "children"]);
  return (
    <button
      type="button"
      {...rest}
      class={`ds-btn ds-btn--${local.variant ?? "primary"} ds-btn--${local.size ?? "md"} ${local.class ?? ""}`}
    >
      {local.children}
    </button>
  );
}
