import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Drawer.css";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { x } from "@neaguio/design-system-icons/glyphs";
import { createDialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from "./dialog";
import { resolvePlacement, useOverlayDir } from "./overlayDir";

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the drawer. */
  trigger?: JSX.Element;
  title: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
  /** Action buttons, right-aligned in the footer. */
  actions?: JSX.Element;
  /** "start"/"end" follow the text direction; "left"/"right" are physical. Default "end"; any other value reads as "end". */
  side?: "start" | "end" | "left" | "right" | "bottom";
  /** Runs before focus moves into the drawer on open; call `event.preventDefault()` to place focus yourself. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Class for the drawer panel. */
  class?: string;
}

const SIDES = ["start", "end", "left", "right", "bottom"] as const;
/** A known side, or "end": an unknown one drew a `ds-drawer--<unknown>` class no stylesheet styles. As in SwipeableDrawer. */
const sideOf = (v: unknown): (typeof SIDES)[number] => (SIDES as readonly unknown[]).includes(v) ? (v as (typeof SIDES)[number]) : "end";

/** Edge-anchored panel on the in-house dialog primitive (./dialog); shares the overlay with Modal. */
export function Drawer(props: DrawerProps) {
  const dir = useOverlayDir();
  const d = createDialog({ open: () => props.open, defaultOpen: props.defaultOpen, onOpenChange: (v) => props.onOpenChange?.(v) });
  const side = () => {
    const s = sideOf(props.side);
    return s === "bottom" ? s : resolvePlacement(s, dir());
  };
  return (
    <>
      <DialogTrigger dialog={d} class="ds-modal__trigger">{props.trigger}</DialogTrigger>
      <DialogPortal dialog={d}>
        <DialogOverlay dialog={d} class="ds-modal__overlay" />
        <DialogContent
          dialog={d}
          class={["ds-drawer", `ds-drawer--${side()}`, props.class]}
          dir={dir()}
          aria-labelledby={d.ids.title}
          aria-describedby={props.description ? d.ids.description : undefined}
          onOpenAutoFocus={(e) => props.onOpenAutoFocus?.(e)}
        >
          <div class="ds-drawer__header">
            <h2 id={d.ids.title} class="ds-drawer__title">{props.title}</h2>
            {props.description && <p id={d.ids.description} class="ds-drawer__description">{props.description}</p>}
          </div>
          <div class="ds-drawer__body">{props.children}</div>
          {props.actions && <div class="ds-drawer__actions">{props.actions}</div>}
          <button type="button" class="ds-modal__close" aria-label="Close" onClick={() => d.setOpen(false)}><Icon name="x" fallback={x} size="sm" /></button>
        </DialogContent>
      </DialogPortal>
    </>
  );
}
