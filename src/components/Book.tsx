import "./Book.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface BookProps extends JSX.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  /** Cover background (any CSS color). */
  color?: string;
  /** Cover width in px. Default 180; a non-finite or non-positive value falls back to 180 and values below 96 clamp up to 96. */
  width?: number;
}

export function Book(props: BookProps) {
  const rest = omit(props, "title", "subtitle", "color", "width", "class", "children", "style");
  // A non-finite or non-positive width would leave the cover shrink-to-fit or zero-sized instead of
  // 180px, and below 96px the cover padding (36px) crushes the title: fall back / clamp up.
  const width = () => (Number.isFinite(props.width) && (props.width as number) > 0 ? Math.max(96, props.width as number) : 180);
  const label = () => [props.title, props.subtitle].map((part) => part?.trim()).filter(Boolean).join(": ");
  return (
    <div
      {...rest}
      role="img"
      aria-label={label()}
      class={["ds-book", props.class]}
      style={{ "--ds-book-width": `${width()}px`, "--ds-book-color": props.color?.trim() ? props.color : "var(--ds-primary)", ...(typeof props.style === "object" ? props.style : {}) }}
    >
      <div class="ds-book__cover" aria-hidden="true">
        <strong class="ds-book__title">{props.title}</strong>
        <Show when={props.subtitle?.trim()}><span class="ds-book__subtitle">{props.subtitle}</span></Show>
        {props.children}
      </div>
    </div>
  );
}
