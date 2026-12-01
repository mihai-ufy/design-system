import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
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
}

export function Card(props: CardProps) {
  const rest = omit(props, "title", "variant", "padding", "interactive", "footer", "class", "children");
  const cls = () =>
    [
      "ds-card",
      `ds-card--${props.variant ?? "default"}`,
      `ds-card--pad-${props.padding ?? "md"}`,
      props.interactive && "ds-card--interactive",
      props.class,
    ].filter(Boolean).join(" ");
  return (
    <section {...rest} class={cls()}>
      <Show when={props.title}><h3 class="ds-card__title">{props.title}</h3></Show>
      {props.children}
      <Show when={props.footer}><footer class="ds-card__footer">{props.footer}</footer></Show>
    </section>
  );
}
