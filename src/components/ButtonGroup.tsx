import "./ButtonGroup.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ButtonGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Accessible name for the group. */
  label?: string;
}

export function ButtonGroup(props: ButtonGroupProps) {
  const rest = omit(props, "orientation", "label", "class");
  const o = () => props.orientation ?? "horizontal";
  return (
    <div
      {...rest}
      role="group"
      aria-label={props.label}
      data-orientation={o()}
      class={`ds-btn-group ds-btn-group--${o()}${props.class ? ` ${props.class}` : ""}`}
    />
  );
}

export interface ButtonGroupSeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Line direction. Defaults to "vertical" (for a horizontal group). */
  orientation?: "horizontal" | "vertical";
}

export function ButtonGroupSeparator(props: ButtonGroupSeparatorProps) {
  const rest = omit(props, "orientation", "class");
  return (
    <div
      {...rest}
      role="separator"
      aria-orientation={props.orientation ?? "vertical"}
      class={`ds-btn-group__separator${props.class ? ` ${props.class}` : ""}`}
    />
  );
}
