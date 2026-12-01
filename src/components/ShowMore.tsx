import "./ShowMore.css";
import { omit, createSignal, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ShowMoreProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Collapsed height in px. */
  collapsedHeight?: number;
  /** Controlled state. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onChange?: (expanded: boolean) => void;
  moreLabel?: string;
  lessLabel?: string;
}

export function ShowMore(props: ShowMoreProps) {
  const rest = omit(props, "collapsedHeight", "expanded", "defaultExpanded", "onChange", "moreLabel", "lessLabel", "class", "children", "style");
  const [inner, setInner] = createSignal(props.defaultExpanded ?? false);
  const open = () => props.expanded ?? inner();
  const id = createUniqueId();
  const toggle = () => { setInner(!open()); props.onChange?.(!open()); };
  return (
    <div {...rest} class={`ds-showmore${open() ? " ds-showmore--open" : ""} ${props.class ?? ""}`}>
      <div id={id} class="ds-showmore__content" style={{ "--ds-showmore-height": `${props.collapsedHeight ?? 80}px` }}>{props.children}</div>
      <button type="button" class="ds-showmore__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id} onClick={toggle}>
        {open() ? props.lessLabel ?? "Show less" : props.moreLabel ?? "Show more"}
      </button>
    </div>
  );
}
