import "./ErrorMessage.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ErrorMessageProps extends JSX.HTMLAttributes<HTMLParagraphElement> {
  size?: "sm" | "md";
}

/** Inline error text. Link it to a field with aria-describedby. */
export function ErrorMessage(props: ErrorMessageProps) {
  const rest = omit(props, "size", "class", "children");
  return (
    <p {...rest} role="alert" class={`ds-error-message ds-error-message--${props.size ?? "sm"} ${props.class ?? ""}`}>
      <svg class="ds-error-message__icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.5h1.5v4.5h-1.5V4.5zm.75 7.5a.9.9 0 110-1.8.9.9 0 010 1.8z" />
      </svg>
      <span>{props.children}</span>
    </p>
  );
}
