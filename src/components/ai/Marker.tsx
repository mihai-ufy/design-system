import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Marker.css";

export interface MarkerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** "default": inline note; "border" adds a bottom rule; "separator" centers it between rules. Default "default". */
  variant?: "default" | "border" | "separator";
}

/**
 * Inline status, note or labeled divider in a conversation timeline, in small muted text. No role by default, so a
 * separator's label is read as text; pass role="status" for live progress markers. Other attributes go on the div.
 */
export function Marker(props: MarkerProps) {
  const rest = omit(props, "variant", "class");
  const variant = () => props.variant ?? "default";
  return (
    <div
      {...rest}
      data-variant={variant()}
      class={["ds-marker", `ds-marker--${variant()}`, props.class]}
    />
  );
}

export interface MarkerIconProps extends JSX.HTMLAttributes<HTMLSpanElement> {}

/** Decorative icon slot, always aria-hidden; an svg inside is drawn at 14px. Other attributes go on the span. */
export function MarkerIcon(props: MarkerIconProps) {
  const rest = omit(props, "class");
  return <span {...rest} aria-hidden="true" class={["ds-marker__icon", props.class]} />;
}

export interface MarkerContentProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Sweeps a highlight across the text for work in progress; plain muted text under reduced motion. Default false. */
  shimmer?: boolean;
}

/** The marker's text. Other attributes go on the span. */
export function MarkerContent(props: MarkerContentProps) {
  const rest = omit(props, "class", "shimmer");
  return (
    <span
      {...rest}
      class={["ds-marker__content", props.shimmer && "ds-marker__content--shimmer", props.class]}
    />
  );
}
