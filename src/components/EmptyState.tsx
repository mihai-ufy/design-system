import "./EmptyState.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface EmptyStateProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  title: JSX.Element;
  /** Supporting text. A blank string draws nothing. */
  description?: JSX.Element;
  /** Decorative icon or illustration. A blank string draws nothing. */
  icon?: JSX.Element;
  /** Call to action, usually a Button. A blank string draws nothing. */
  action?: JSX.Element;
}

/** Blank text draws an empty heading, icon box or action row; only a non-blank string is blank. */
const hasContent = (v: JSX.Element | undefined): boolean => v != null && !(typeof v === "string" && !v.trim());

export function EmptyState(props: EmptyStateProps) {
  const rest = omit(props, "title", "description", "icon", "action", "class", "children");
  return (
    <div {...rest} class={["ds-empty-state", props.class]}>
      <Show when={hasContent(props.icon)}><div class="ds-empty-state__icon" aria-hidden="true">{props.icon}</div></Show>
      <Show when={hasContent(props.title)}><h3 class="ds-empty-state__title">{props.title}</h3></Show>
      <Show when={hasContent(props.description)}><p class="ds-empty-state__desc">{props.description}</p></Show>
      {props.children}
      <Show when={hasContent(props.action)}><div class="ds-empty-state__action">{props.action}</div></Show>
    </div>
  );
}
