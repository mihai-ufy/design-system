import { Show, omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import "./Card.css";

export interface CardProps extends JSX.HTMLAttributes<HTMLElement> {
  title?: string;
  /** Surface treatment. */
  variant?: "default" | "muted" | "flat";
  /** Inner padding. */
  padding?: "none" | "sm" | "md" | "lg";
  /** Adds hover and focus styles; use with a link or button inside, or tabindex. */
  interactive?: boolean;
  /** Optional footer content (actions, metadata). */
  footer?: JSX.Element;
  /** Renders the whole card as a link (`<a class="ds-card">`) with hover and focus styles. Don't nest links or buttons inside. */
  href?: string;
  target?: string;
  rel?: string;
}

export function Card(props: CardProps) {
  const rest = omit(props, "title", "variant", "padding", "interactive", "footer", "class", "children");
  return (
    <Dynamic component={props.href === undefined ? "section" : "a"} {...rest} class={[
        "ds-card",
        `ds-card--${props.variant ?? "default"}`,
        `ds-card--pad-${props.padding ?? "md"}`,
        (props.interactive || props.href !== undefined) && "ds-card--interactive",
        props.class,
      ]}>
      <Show when={props.title}><h3 class="ds-card__title">{props.title}</h3></Show>
      {props.children}
      <Show when={props.footer}><footer class="ds-card__footer">{props.footer}</footer></Show>
    </Dynamic>
  );
}
