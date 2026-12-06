import "./ShowMore.css";
import { omit, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

export interface ShowMoreProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Collapsed height in px. Default 80. */
  collapsedHeight?: number;
  /** Controlled state. */
  expanded?: boolean;
  /** Initial state when uncontrolled. Default false. */
  defaultExpanded?: boolean;
  /** Called with the new state when the toggle is pressed, also when controlled. */
  onChange?: (expanded: boolean) => void;
  /** Toggle text while collapsed. Default "Show more". */
  moreLabel?: string;
  /** Toggle text while expanded. Default "Show less". */
  lessLabel?: string;
}

export function ShowMore(props: ShowMoreProps) {
  const rest = omit(props, "collapsedHeight", "expanded", "defaultExpanded", "onChange", "moreLabel", "lessLabel", "class", "children");
  const [open, setOpen] = useControllable(() => props.expanded, props.defaultExpanded ?? false, (v) => props.onChange?.(v));
  const id = createUniqueId();
  const toggle = () => setOpen(!open());
  return (
    <div {...rest} class={["ds-showmore", open() && "ds-showmore--open", props.class]}>
      <div id={id} class="ds-showmore__content" style={{ "--ds-showmore-height": `${props.collapsedHeight ?? 80}px` }}>{props.children}</div>
      <button type="button" class="ds-showmore__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id} onClick={toggle}>
        {open() ? props.lessLabel ?? "Show less" : props.moreLabel ?? "Show more"}
      </button>
    </div>
  );
}
