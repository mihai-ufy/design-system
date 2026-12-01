import { Dialog } from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Drawer.css";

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
  side?: "left" | "right" | "bottom";
}

/** Edge-anchored panel built on Kobalte's Dialog; shares the overlay with Modal. */
export function Drawer(props: DrawerProps) {
  return (
    <Dialog open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
      {props.trigger && <Dialog.Trigger as="span" class="ds-modal__trigger">{props.trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay class="ds-modal__overlay" />
        <Dialog.Content class={`ds-drawer ds-drawer--${props.side ?? "right"}`}>
          <div class="ds-drawer__header">
            <Dialog.Title class="ds-drawer__title">{props.title}</Dialog.Title>
            {props.description && <Dialog.Description class="ds-drawer__description">{props.description}</Dialog.Description>}
          </div>
          <div class="ds-drawer__body">{props.children}</div>
          {props.actions && <div class="ds-drawer__actions">{props.actions}</div>}
          <Dialog.CloseButton class="ds-modal__close" aria-label="Close">×</Dialog.CloseButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}
