import "./Description.css";
import { Show, createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { circleHelp } from "../icons/glyphs";
import { Tooltip } from "./Tooltip";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Collapse. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

export interface DescriptionProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Label above the content; it also ends the hint button's name ("More information <title>"). A blank title draws no title row, and no hint button to be named after it. */
  title: JSX.Element;
  /**
   * Extra help behind a "?" (circle-help icon) button beside the title, in a toggletip: hover or focus shows it, and a
   * click, tap, Enter or Space keeps it open, so touch screens can read it too; a second one hides it. A blank hint
   * draws no button.
   */
  hint?: JSX.Element;
  /** The value or text described, below the title. A blank one draws no content box. */
  children?: JSX.Element;
}

/** A title over its content, with an optional hint beside the title. `class` and other div attributes go to the root div. */
export function Description(props: DescriptionProps) {
  const rest = omit(props, "title", "hint", "children", "class");
  const id = `ds-description-${createUniqueId()}`;
  return (
    <div {...rest} class={["ds-description", props.class]}>
      <Show when={hasContent(props.title)}>
        <div class="ds-description__title">
          <span id={`${id}-title`}>{props.title}</span>
          <Show when={hasContent(props.hint)}>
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
      </Show>
      <Show when={hasContent(props.children)}>
        <div class="ds-description__content">{props.children}</div>
      </Show>
    </div>
  );
}
