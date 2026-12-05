import { arrow, type Placement } from "@floating-ui/dom";
import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { createDialog, DialogContent, DialogPortal } from "./dialog";
import { createFloating, FloatingArrow } from "./floating";
import { resolvePlacement, useOverlayDir } from "./overlayDir";

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that toggles the popover (rendered inside a button). */
  trigger: JSX.Element;
  /** Optional heading; also names the popover for assistive tech. */
  title?: JSX.Element;
  children?: JSX.Element;
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left" | "start" | "end";
  /** Class for the trigger button. */
  triggerClass?: string;
  /** Show a small arrow pointing at the trigger. */
  arrow?: boolean;
  /** Class for the popover panel. */
  class?: string;
}

/** Click-triggered floating panel with arbitrary content, on the in-house dialog primitive (./dialog). */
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
    middleware: tip() ? [arrow({ element: tip()!, padding: 4 })] : undefined,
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
          {props.arrow && <FloatingArrow ref={setTip} class="ds-popover__arrow" />}
          {props.title && <h2 id={d.ids.title} class="ds-popover__title">{props.title}</h2>}
          <div class="ds-popover__body">{props.children}</div>
          <button type="button" class="ds-popover__close" aria-label="Close" onClick={() => d.setOpen(false)}><Icon name="x" fallback={x} size="sm" /></button>
        </DialogContent>
      </DialogPortal>
    </>
  );
}
