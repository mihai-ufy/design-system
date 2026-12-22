import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Marker.css";

export interface MarkerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** "default": inline note; "border" adds a bottom rule; "separator" centers it between rules. Default "default". An unknown variant reads as "default". */
  variant?: "default" | "border" | "separator";
}

const variants = ["default", "border", "separator"] as const;

/** Children that draw nothing: blank text, an empty array of blank text, or no children at all. */
function hasChildren(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasChildren);
  return true;
}

/**
 * Inline status, note or labeled divider in a conversation timeline, in small muted text. No role by default, so a
 * separator's label is read as text; pass role="status" for live progress markers. Other attributes go on the div.
 */
export function Marker(props: MarkerProps) {
  const rest = omit(props, "variant", "class", "children");
  // An unknown variant has no stylesheet, so the marker would draw unstyled; fall back to default.
  const variant = () => ((variants as readonly string[]).includes(props.variant ?? "") ? props.variant : "default");
  // A blank marker draws only padding, or two separator rules with no label between them; draw nothing.
  return (
    <Show when={hasChildren(props.children)}>
      <div
        {...rest}
        data-variant={variant()}
        class={["ds-marker", `ds-marker--${variant()}`, props.class]}
      >
        {props.children}
      </div>
    </Show>
  );
}

export interface MarkerIconProps extends JSX.HTMLAttributes<HTMLSpanElement> {}

/** Decorative icon slot, always aria-hidden; an svg inside is drawn at 14px. Other attributes go on the span. */
export function MarkerIcon(props: MarkerIconProps) {
  const rest = omit(props, "class");
  return <span {...rest} aria-hidden="true" class={["ds-marker__icon", props.class]} />;
}

export interface MarkerContentProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Sweeps a highlight across the text for work in progress; plain muted text under reduced motion. Default false. Only the boolean true shimmers. */
  shimmer?: boolean;
}

/** The marker's text. Other attributes go on the span. */
export function MarkerContent(props: MarkerContentProps) {
  const rest = omit(props, "class", "shimmer");
  return (
    <span
      {...rest}
      class={["ds-marker__content", props.shimmer === true && "ds-marker__content--shimmer", props.class]}
    />
  );
}
