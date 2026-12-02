import "./Book.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface BookProps extends JSX.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  /** Cover background (any CSS color). */
  color?: string;
  /** Cover width in px. */
  width?: number;
}

export function Book(props: BookProps) {
  const rest = omit(props, "title", "subtitle", "color", "width", "class", "children", "style");
  return (
    <div
      {...rest}
      role="img"
      aria-label={props.subtitle ? `${props.title}: ${props.subtitle}` : props.title}
      class={["ds-book", props.class]}
      style={{ "--ds-book-width": `${props.width ?? 180}px`, "--ds-book-color": props.color ?? "var(--ds-primary)", ...(typeof props.style === "object" ? props.style : {}) }}
    >
      <div class="ds-book__cover" aria-hidden="true">
        <strong class="ds-book__title">{props.title}</strong>
        <Show when={props.subtitle}><span class="ds-book__subtitle">{props.subtitle}</span></Show>
        {props.children}
      </div>
    </div>
  );
}
