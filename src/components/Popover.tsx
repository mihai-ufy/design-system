import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { createDialog, DialogContent, DialogPortal } from "./dialog";
import { createFloating, type Placement } from "./floating";
import { resolvePlacement, useOverlayDir } from "./overlayDir";

export interface PopoverProps {
  /** Controlled open state; leave undefined for uncontrolled. */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /**
   * Called with the new state when the trigger opens or closes it, or the close button, Escape, a press outside or focus
   * moving out closes it. While controlled, the popover only follows `open`.
   */
  onOpenChange?: (open: boolean) => void;
  /** Content of the trigger `<button>`: text or an icon, not a Button or other control (it would be nested in a button). */
  trigger: JSX.Element;
  /** Heading at the top, an `<h2>`, and the popover's accessible name (aria-labelledby); without it the dialog has no name. */
  title?: JSX.Element;
  /** Panel content, before the close button; focus moves to its first control on open (else to the close button). */
  children?: JSX.Element;
  /**
   * Preferred side and alignment; flips to the other side, then shifts, to stay inside the viewport. `start` and `end`
   * are the side the text starts and ends on (right and left in rtl). Default "bottom-start".
   */
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left" | "start" | "end";
  /** Class for the trigger button; replaces the default styling. Default "ds-popover__trigger". */
  triggerClass?: string;
  /** Show a small arrow pointing at the trigger. Default false. */
  arrow?: boolean;
  /** Extra class for the popover panel (`.ds-popover`). */
  class?: string;
}

/** The arrow, pointing up; Popover.css rotates it to face the trigger. */
const ARROW_PATH = "M23,27.8c1.1,1.2,3.4,2.2,5,2.2h2H0h2c1.7,0,3.9-1,5-2.2l6.6-7.2c0.7-0.8,2-0.8,2.7,0L23,27.8L23,27.8z";

/**
 * A button that opens a non-modal dialog (`role="dialog"`) next to it, 6px away, for rich content and small forms; on
 * ./dialog and ./floating. Focus moves into the panel; Escape, a press outside, focus moving out, the close button or the
 * trigger close it, and focus goes back to the trigger unless it has moved on. Tab is not kept inside and the page is
 * neither hidden nor scroll-locked. The panel is portaled into the dialog that holds the trigger, else into `<body>`.
 */
export function Popover(props: PopoverProps) {
  const dir = useOverlayDir();
  const d = createDialog({ open: () => props.open, defaultOpen: props.defaultOpen, onOpenChange: (v) => props.onOpenChange?.(v) });
  const [panel, setPanel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [tip, setTip] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  createFloating(d.trigger, panel, () => ({
    placement: resolvePlacement(props.placement ?? "bottom-start", dir()) as Placement,
    gutter: 6,
    dir: dir(),
    arrow: tip(),
  }));
  return (
    <>
      <button {...d.triggerProps} type="button" class={props.triggerClass ?? "ds-popover__trigger"} {...d.triggerState()}>{props.trigger}</button>
      <DialogPortal dialog={d} nested>
        <DialogContent
          dialog={d}
          modal={false}
          ref={setPanel}
          class={["ds-popover", props.class]}
          dir={dir()}
          aria-labelledby={props.title ? d.ids.title : undefined}
        >
          {props.arrow && (
            <div ref={setTip} class="ds-floating-arrow ds-popover__arrow" aria-hidden="true">
              <svg viewBox="0 0 30 30" fill="currentColor"><path d={ARROW_PATH} /></svg>
            </div>
          )}
          {props.title && <h2 id={d.ids.title} class="ds-popover__title">{props.title}</h2>}
          <div class="ds-popover__body">{props.children}</div>
          <button type="button" class="ds-popover__close" aria-label="Close" onClick={() => d.setOpen(false)}><Icon name="x" fallback={x} size="sm" /></button>
        </DialogContent>
      </DialogPortal>
    </>
  );
}
