import { createEffect, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Tooltip.css";
import { createHoverOverlay } from "./hoverOverlay";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import type { Placement } from "./floating";

export interface TooltipProps {
  /** Tooltip content. A blank one draws nothing. */
  content: JSX.Element;
  /** The element that triggers the tooltip (should be focusable). A blank one draws nothing. */
  children: JSX.Element;
  /** Preferred side; flips if there is no room. `start`/`end` follow the text direction. An unknown one reads as `"top"`. */
  placement?: "top" | "bottom" | "left" | "right" | "start" | "end";
  /** Delay before opening, in ms. A non-finite value reads as the default, a negative one opens at once. */
  openDelay?: number;
  /** Delay before closing, in ms. A non-finite value reads as the default, a negative one closes at once. */
  closeDelay?: number;
  /** Surface colours (dark on dark, light on light, with a border) instead of the default contrasting fill. Only boolean `true` counts. */
  inverted?: boolean;
  /** Prevents the tooltip from opening. Only boolean `true` counts. */
  disabled?: boolean;
  /**
   * A click or tap on the trigger opens the tooltip and keeps it open until Escape, a press outside, scrolling, focus
   * moving on or another tooltip opening; a second one closes it (a toggletip). For an info button whose tooltip holds text found nowhere else:
   * touch screens, which have no hover, can show it too.
   */
  toggle?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Adds or removes one id in an element's `aria-describedby` list, keeping any ids already there. */
function toggleDescribedBy(el: Element, id: string, on: boolean) {
  const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((x) => x && x !== id);
  if (on) ids.push(id);
  if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
  else el.removeAttribute("aria-describedby");
}

const PLACEMENTS = ["top", "bottom", "left", "right", "start", "end"] as const;

/** A delay in whole milliseconds: a non-finite value reads as the default, a negative one as at once. As in ContextCard. */
const delay = (value: number | undefined, fallback: number): number =>
  (typeof value === "number" && Number.isFinite(value)) ? Math.max(0, Math.trunc(value)) : fallback;

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in ContextCard. */
function hasContent(value: unknown): boolean {
  if (value == null || typeof value === "boolean") return false;
  if (typeof value === "string" || typeof value === "number") return String(value).trim().length > 0;
  if (Array.isArray(value)) return value.some(hasContent);
  return true;
}

/**
 * Text label shown on hover or keyboard focus of its child, after `openDelay`. Built on the in-house hover overlay
 * (src/components/hoverOverlay.tsx): Escape, a click on the trigger (with `toggle`, a second one), blur or scrolling
 * close it; the pointer can move onto the tooltip without closing it.
 */
export function Tooltip(props: TooltipProps) {
  const dir = useOverlayDir();
  const id = `ds-tooltip-${createUniqueId()}`;
  const overlay = createHoverOverlay({
    kind: "tooltip",
    // Only booleans count: a truthy string like "false" must not open or disable the tooltip, and only a
    // function counts as onOpenChange (a string would throw when an open called it).
    open: () => (typeof props.open === "boolean" ? props.open : undefined),
    defaultOpen: props.defaultOpen === true,
    onOpenChange: (v) => { if (typeof props.onOpenChange === "function") props.onOpenChange(v); },
    disabled: () => props.disabled === true,
    toggle: () => props.toggle === true,
    openDelay: () => delay(props.openDelay, 300),
    closeDelay: () => delay(props.closeDelay, 0),
  });
  // The wrapper span is not what gets focus: describe the child too, so screen readers announce the tooltip on it.
  createEffect(() => (overlay.open() ? overlay.trigger()?.firstElementChild : undefined), (child) => {
    if (!child) return;
    toggleDescribedBy(child, id, true);
    return () => toggleDescribedBy(child, id, false);
  });
  // A blank trigger or content would open an empty bubble from an unnamed control; draw nothing instead.
  // An unknown placement has no side in floating, so it drew "undefined center" as its transform origin;
  // read it as "top", as ContextCard reads an unknown placement as its default.
  const placement = () => (PLACEMENTS.includes(props.placement as (typeof PLACEMENTS)[number]) ? props.placement! : "top");
  return (
    <Show when={hasContent(props.content) && hasContent(props.children)}>
      <>
        <span
          {...overlay.triggerProps}
          {...overlay.dataset()}
          class="ds-tooltip-trigger"
          style={{ display: "inline-flex" }}
          aria-describedby={overlay.open() ? id : undefined}
        >
          {props.children}
        </span>
        <overlay.Content
          id={id}
          role="tooltip"
          class={["ds-tooltip", props.inverted === true && "ds-tooltip--inverted"]}
          placement={resolvePlacement(placement(), dir()) as Placement}
          gutter={6}
          dir={dir()}
        >
          {props.content}
        </overlay.Content>
      </>
    </Show>
  );
}
