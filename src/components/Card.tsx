import { Show, omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import "./Card.css";

export interface CardProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Heading at the top, an `<h3 class="ds-card__title">`; not set as the title attribute. */
  title?: string;
  /** Background: "muted" is --ds-bg-alt, "flat" transparent; every variant keeps the border and has no shadow. Default "default". */
  variant?: "default" | "muted" | "flat";
  /** Inner padding: 0, --ds-space-3, -4 or -6 (12, 16, 24px). Default "md". */
  padding?: "none" | "sm" | "md" | "lg";
  /**
   * Adds a pointer cursor, a lift on hover and a focus ring while the card or anything in it has focus; use with a link
   * or button inside, or tabindex. Default false.
   */
  interactive?: boolean;
  /** Footer content (actions, metadata): a `<footer>` under a divider, its children in a row spaced apart. */
  footer?: JSX.Element;
  /** Renders the whole card as a link (`<a class="ds-card">`) with the interactive styles. Don't nest links or buttons inside. An empty (or whitespace-only) href renders a `<section>` instead. */
  href?: string;
  /** Link target, for use with href. `target="_blank"` gets `rel="noopener noreferrer"` unless you pass `rel`. */
  target?: string;
  /** Link rel, for use with href. */
  rel?: string;
}

/**
 * A bordered surface that groups related content: the title, the children, then the footer. Renders a `<section>`, or
 * an `<a>` when href is set; other attributes (id, tabindex, aria-*, event handlers) are forwarded to it.
 */
export function Card(props: CardProps) {
  const rest = omit(props, "title", "variant", "padding", "interactive", "footer", "href", "target", "rel", "class", "children");
  /** An empty href would render a dead `<a href="">` that reloads the page, so it counts as no href. */
  const isLink = () => !!props.href?.trim();
  return (
    <Dynamic
      component={isLink() ? "a" : "section"}
      {...rest}
      href={isLink() ? props.href : undefined}
      target={isLink() ? props.target : undefined}
      rel={isLink() ? props.rel ?? (props.target === "_blank" ? "noopener noreferrer" : undefined) : undefined}
      class={[
        "ds-card",
        `ds-card--${props.variant ?? "default"}`,
        `ds-card--pad-${props.padding ?? "md"}`,
        (props.interactive || isLink()) && "ds-card--interactive",
        props.class,
      ]}
    >
      <Show when={props.title}><h3 class="ds-card__title">{props.title}</h3></Show>
      {props.children}
      <Show when={props.footer}><footer class="ds-card__footer">{props.footer}</footer></Show>
    </Dynamic>
  );
}
