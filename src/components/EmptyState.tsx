import "./EmptyState.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface EmptyStateProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  title: JSX.Element;
  description?: JSX.Element;
  /** Decorative icon or illustration. */
  icon?: JSX.Element;
  /** Call to action, usually a Button. */
  action?: JSX.Element;
}

export function EmptyState(props: EmptyStateProps) {
  const rest = omit(props, "title", "description", "icon", "action", "class", "children");
  return (
    <div {...rest} class={`ds-empty-state ${props.class ?? ""}`}>
      <Show when={props.icon}><div class="ds-empty-state__icon" aria-hidden="true">{props.icon}</div></Show>
      <h3 class="ds-empty-state__title">{props.title}</h3>
      <Show when={props.description}><p class="ds-empty-state__desc">{props.description}</p></Show>
      {props.children}
      <Show when={props.action}><div class="ds-empty-state__action">{props.action}</div></Show>
    </div>
  );
}
