import "./EmptyState.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClassList as cleanClass, nonBlank as usable } from "./sanitize";

export interface EmptyStateProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  title: JSX.Element;
  /** Supporting text. A blank one (or a boolean) draws nothing. */
  description?: JSX.Element;
  /** Decorative icon or illustration. A blank one (or a boolean) draws nothing. */
  icon?: JSX.Element;
  /** Call to action, usually a Button. A blank one (or a boolean) draws nothing. */
  action?: JSX.Element;
}

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all (including a boolean). As in Note. */
function hasContent(value: unknown): boolean {
  if (value == null || typeof value === "boolean") return false;
  if (typeof value === "string" || typeof value === "number") return String(value).trim().length > 0;
  if (Array.isArray(value)) return value.some(hasContent);
  return true;
}

export function EmptyState(props: EmptyStateProps) {
  const rest = omit(props, "title", "description", "icon", "action", "class", "children", "id", "aria-label", "aria-labelledby", "role");
  // `role` is a typed union, not a plain string: only a non-blank one passes, anything else draws no role.
  const role = () => (typeof props.role === "string" && props.role.trim() ? props.role : undefined);
  return (
    <div
      {...rest}
      id={usable(props.id)}
      aria-label={usable(props["aria-label"])}
      aria-labelledby={usable(props["aria-labelledby"])}
      role={role()}
      class={["ds-empty-state", cleanClass(props.class)]}
    >
      <Show when={hasContent(props.icon)}><div class="ds-empty-state__icon" aria-hidden="true">{props.icon}</div></Show>
      <Show when={hasContent(props.title)}><h3 class="ds-empty-state__title">{props.title}</h3></Show>
      <Show when={hasContent(props.description)}><p class="ds-empty-state__desc">{props.description}</p></Show>
      {props.children}
      <Show when={hasContent(props.action)}><div class="ds-empty-state__action">{props.action}</div></Show>
    </div>
  );
}
