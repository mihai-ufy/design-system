import "./ShowMore.css";
import { omit, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

export interface ShowMoreProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Collapsed height in px. Default 80. A non-finite or non-positive height reads as 80. */
  collapsedHeight?: number;
  /** Controlled state. Only boolean `true` counts. */
  expanded?: boolean;
  /** Initial state when uncontrolled. Default false. Only boolean `true` counts. */
  defaultExpanded?: boolean;
  /** Called with the new state when the toggle is pressed, also when controlled. */
  onChange?: (expanded: boolean) => void;
  /** Toggle text while collapsed. Default "Show more". A blank or non-string label reads as the default. */
  moreLabel?: string;
  /** Toggle text while expanded. Default "Show less". A blank or non-string label reads as the default. */
  lessLabel?: string;
}

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A string with something in it, as given; anything else (blank, non-string) reads as the default. */
const labelOr = (v: unknown, fallback: string): string => (typeof v === "string" && v.trim() ? v : fallback);

/** A usable clamp: a finite height above 0; anything else (NaN, Infinity, 0, negative, non-number) reads as 80. */
const heightOf = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 80);

export function ShowMore(props: ShowMoreProps) {
  const rest = omit(props, "collapsedHeight", "expanded", "defaultExpanded", "onChange", "moreLabel", "lessLabel", "class", "children");
  const [open, setOpen] = useControllable(
    () => (props.expanded === undefined ? undefined : props.expanded === true),
    props.defaultExpanded === true,
    (v) => props.onChange?.(v),
  );
  const id = createUniqueId();
  const toggle = () => setOpen(!open());
  // Blank content would draw a toggle for nothing to expand; draw nothing instead.
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} class={["ds-showmore", open() && "ds-showmore--open", props.class]}>
        <div id={id} class="ds-showmore__content" style={{ "--ds-showmore-height": `${heightOf(props.collapsedHeight)}px` }}>{props.children}</div>
        <button type="button" class="ds-showmore__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id} onClick={toggle}>
          {open() ? labelOr(props.lessLabel, "Show less") : labelOr(props.moreLabel, "Show more")}
        </button>
      </div>
    </Show>
  );
}
