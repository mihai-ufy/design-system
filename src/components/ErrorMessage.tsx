import "./ErrorMessage.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { circleAlert } from "../icons/glyphs";

export interface ErrorMessageProps extends JSX.HTMLAttributes<HTMLParagraphElement> {
  size?: "sm" | "md";
}

/** Inline error text. Link it to a field with aria-describedby. */
export function ErrorMessage(props: ErrorMessageProps) {
  const rest = omit(props, "size", "class", "children");
  return (
    <p {...rest} role="alert" class={["ds-error-message", `ds-error-message--${props.size ?? "sm"}`, props.class]}>
      <Icon name="circle-alert" fallback={circleAlert} size="sm" class="ds-error-message__icon" />
      <span>{props.children}</span>
    </p>
  );
}
