import "./ErrorMessage.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { circleAlert } from "@neaguio/design-system-icons/glyphs";

export interface ErrorMessageProps extends JSX.HTMLAttributes<HTMLParagraphElement> {
  /** Text size. Default "sm"; any other value reads as "sm". */
  size?: "sm" | "md";
}

/** Children that draw nothing: blank text, an empty array of blank text, or no children at all. */
function hasChildren(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasChildren);
  return true;
}

/** Inline error text. Link it to a field with aria-describedby. */
export function ErrorMessage(props: ErrorMessageProps) {
  const rest = omit(props, "size", "class", "children", "role");
  // An unknown size has no stylesheet, so it would draw at no font size; fall back to sm.
  const size = () => (props.size === "md" ? "md" : "sm");
  // A blank message draws only an icon and an empty alert; draw nothing.
  return (
    <Show when={hasChildren(props.children)}>
      <p {...rest} role={props.role ?? "alert"} class={["ds-error-message", `ds-error-message--${size()}`, props.class]}>
        <Icon name="circle-alert" fallback={circleAlert} size="sm" class="ds-error-message__icon" />
        <span class="ds-error-message__text">{props.children}</span>
      </p>
    </Show>
  );
}
