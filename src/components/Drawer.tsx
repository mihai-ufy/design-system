import { Dialog } from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Drawer.css";
import { RtlLocale, resolvePlacement, useOverlayDir } from "./overlayDir";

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
}

/** Edge-anchored panel built on Kobalte's Dialog; shares the overlay with Modal. */
export function Drawer(props: DrawerProps) {
  const dir = useOverlayDir();
  const side = () => {
    const s = props.side ?? "end";
    return s === "bottom" ? s : resolvePlacement(s, dir());
  };
  return (
    <RtlLocale><Dialog open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
      {props.trigger && <Dialog.Trigger as="span" class="ds-modal__trigger">{props.trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay class="ds-modal__overlay" />
        <Dialog.Content class={`ds-drawer ds-drawer--${side()}`} dir={dir()} onOpenAutoFocus={props.onOpenAutoFocus}>
          <div class="ds-drawer__header">
            <Dialog.Title class="ds-drawer__title">{props.title}</Dialog.Title>
            {props.description && <Dialog.Description class="ds-drawer__description">{props.description}</Dialog.Description>}
          </div>
          <div class="ds-drawer__body">{props.children}</div>
          {props.actions && <div class="ds-drawer__actions">{props.actions}</div>}
          <Dialog.CloseButton class="ds-modal__close" aria-label="Close">×</Dialog.CloseButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog></RtlLocale>
  );
}
