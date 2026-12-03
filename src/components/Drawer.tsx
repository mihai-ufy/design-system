import { Dialog } from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Drawer.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { RtlLocale } from "./rtlLocale";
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
  /** "start"/"end" follow the text direction; "left"/"right" are physical. */
  side?: "start" | "end" | "left" | "right" | "bottom";
  /** Runs before focus moves into the drawer on open; call `event.preventDefault()` to place focus yourself. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Class for the drawer panel. */
  class?: string;
}

/** The selector Kobalte's focus trap uses to find the first focus target. */
const TABBABLE = 'a[href]:not([tabindex="-1"]), button:not([tabindex="-1"]), input:not([tabindex="-1"]), textarea:not([tabindex="-1"]), select:not([tabindex="-1"]), details:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

/** Edge-anchored panel built on Kobalte's Dialog; shares the overlay with Modal. */
export function Drawer(props: DrawerProps) {
  const dir = useOverlayDir();
  const side = () => {
    const s = props.side ?? "end";
    return s === "bottom" ? s : resolvePlacement(s, dir());
  };
  // Kobalte focuses the first tabbable with a plain focus() while the panel is still translated
  // off-screen by the slide-in. Mobile Safari then scrolls the page to "reveal" it, so the fixed
  // panel ends up offset from the viewport by an amount that depends on the page's scroll position.
  // Move focus to the same element without scrolling.
  const focusFirst = (e: Event) => {
    props.onOpenAutoFocus?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    const content = e.currentTarget as HTMLElement;
    (content.querySelector<HTMLElement>(TABBABLE) ?? content).focus({ preventScroll: true });
  };
  return (
    <RtlLocale><Dialog open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
      {props.trigger && <Dialog.Trigger as="span" class="ds-modal__trigger">{props.trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay class="ds-modal__overlay" />
        <Dialog.Content role="dialog" class={["ds-drawer", `ds-drawer--${side()}`, props.class]} dir={dir()} onOpenAutoFocus={focusFirst}>
          <div class="ds-drawer__header">
            <Dialog.Title class="ds-drawer__title">{props.title}</Dialog.Title>
            {props.description && <Dialog.Description class="ds-drawer__description">{props.description}</Dialog.Description>}
          </div>
          <div class="ds-drawer__body">{props.children}</div>
          {props.actions && <div class="ds-drawer__actions">{props.actions}</div>}
          <Dialog.CloseButton class="ds-modal__close" aria-label="Close"><Icon name="x" fallback={x} size="sm" /></Dialog.CloseButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog></RtlLocale>
  );
}
