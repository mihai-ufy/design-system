import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Marker.css";

export interface MarkerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** default: inline note. border: adds a bottom rule. separator: centered label between rules. */
  variant?: "default" | "border" | "separator";
}

/** Inline status/note/divider in a conversation timeline. Pass role="status" for live progress markers. */
export function Marker(props: MarkerProps) {
  const rest = omit(props, "variant", "class");
  const variant = () => props.variant ?? "default";
  return (
    <div
      {...rest}
      data-variant={variant()}
      class={`ds-marker ds-marker--${variant()} ${props.class ?? ""}`.trim()}
    />
  );
}

export interface MarkerIconProps extends JSX.HTMLAttributes<HTMLSpanElement> {}

/** Decorative icon slot; hidden from assistive tech. */
export function MarkerIcon(props: MarkerIconProps) {
  const rest = omit(props, "class");
  return <span {...rest} aria-hidden="true" class={`ds-marker__icon ${props.class ?? ""}`.trim()} />;
}

export interface MarkerContentProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Animate the text to indicate streaming/in-progress. */
  shimmer?: boolean;
}

export function MarkerContent(props: MarkerContentProps) {
  const rest = omit(props, "class", "shimmer");
  return (
    <span
      {...rest}
      class={`ds-marker__content${props.shimmer ? " ds-marker__content--shimmer" : ""} ${props.class ?? ""}`.trim()}
    />
  );
}
