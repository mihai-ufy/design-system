import { createEffect, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Tooltip.css";
import { createHoverOverlay } from "./hoverOverlay";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import type { Placement } from "./floating";

export interface TooltipProps {
  /** Tooltip content. */
  content: JSX.Element;
  /** The element that triggers the tooltip (should be focusable). */
  children: JSX.Element;
  placement?: "top" | "bottom" | "left" | "right" | "start" | "end";
  /** Delay before opening, in ms. */
  openDelay?: number;
  closeDelay?: number;
  /** Surface colours (dark on dark, light on light, with a border) instead of the default contrasting fill. */
  inverted?: boolean;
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
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (v) => props.onOpenChange?.(v),
    disabled: () => props.disabled,
    toggle: () => props.toggle,
    openDelay: () => props.openDelay ?? 300,
    closeDelay: () => props.closeDelay ?? 0,
  });
  // The wrapper span is not what gets focus: describe the child too, so screen readers announce the tooltip on it.
  createEffect(() => (overlay.open() ? overlay.trigger()?.firstElementChild : undefined), (child) => {
    if (!child) return;
    toggleDescribedBy(child, id, true);
    return () => toggleDescribedBy(child, id, false);
  });
  return (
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
        class={["ds-tooltip", props.inverted && "ds-tooltip--inverted"]}
        placement={resolvePlacement(props.placement ?? "top", dir()) as Placement}
        gutter={6}
        dir={dir()}
      >
        {props.content}
      </overlay.Content>
    </>
  );
}
