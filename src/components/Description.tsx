import "./Description.css";
import { Show, createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { circleHelp } from "../icons/glyphs";
import { Tooltip } from "./Tooltip";

export interface DescriptionProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Label of the field. */
  title: JSX.Element;
  /**
   * Extra help behind a "?" button beside the title, in a toggletip: hover or focus shows it, and a click or tap keeps
   * it open, so touch screens can read it too.
   */
  hint?: JSX.Element;
  /** The description content. */
  children?: JSX.Element;
}

export function Description(props: DescriptionProps) {
  const rest = omit(props, "title", "hint", "children", "class");
  const id = `ds-description-${createUniqueId()}`;
  return (
    <div {...rest} class={["ds-description", props.class]}>
      <div class="ds-description__title">
        <span id={`${id}-title`}>{props.title}</span>
        <Show when={props.hint}>
          <Tooltip content={props.hint} toggle>
            {/* Named "More information" plus the title, so a page of hints doesn't read as a row of identical buttons. */}
            <button
              type="button"
              id={`${id}-hint`}
              class="ds-description__hint"
              aria-label="More information"
              aria-labelledby={`${id}-hint ${id}-title`}
            >
              <Icon name="circle-help" fallback={circleHelp} size="sm" />
            </button>
          </Tooltip>
        </Show>
      </div>
      <div class="ds-description__content">{props.children}</div>
    </div>
  );
}
