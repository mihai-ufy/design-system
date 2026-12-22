import "./Entity.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "./Avatar";

export interface EntityProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  subtitle?: JSX.Element;
  /** Image URL for the avatar; initials from title are used as fallback. */
  src?: string;
  /** Replaces the avatar entirely. */
  media?: JSX.Element;
  /** Trailing content such as a button or badge. */
  action?: JSX.Element;
}

export function Entity(props: EntityProps) {
  const rest = omit(props, "title", "subtitle", "src", "media", "action", "class");
  return (
    <div {...rest} class={["ds-entity", props.class]}>
      <Show when={props.media} fallback={<Avatar name={props.title} src={props.src} />}><div class="ds-entity__media">{props.media}</div></Show>
      <div class="ds-entity__text">
        <div class="ds-entity__title">{props.title}</div>
        <Show when={props.subtitle}><div class="ds-entity__subtitle">{props.subtitle}</div></Show>
      </div>
      <Show when={props.action}><div class="ds-entity__action">{props.action}</div></Show>
    </div>
  );
}
