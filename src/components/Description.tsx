import "./Description.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Tooltip } from "./Tooltip";

export interface DescriptionProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Label of the field. */
  title: JSX.Element;
  /** Optional extra help shown in a tooltip next to the title. */
  hint?: JSX.Element;
  /** The description content. */
  children?: JSX.Element;
}

export function Description(props: DescriptionProps) {
  const rest = omit(props, "title", "hint", "children", "class");
  return (
    <div {...rest} class={`ds-description ${props.class ?? ""}`}>
      <div class="ds-description__title">
        {props.title}
        <Show when={props.hint}>
          <Tooltip content={props.hint}>
            <span class="ds-description__hint" tabindex="0" role="img" aria-label="More information">?</span>
          </Tooltip>
        </Show>
      </div>
      <div class="ds-description__content">{props.children}</div>
    </div>
  );
}
