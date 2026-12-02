import { Dialog } from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import { Icon } from "../icons";
import { RtlLocale, useOverlayDir } from "./overlayDir";

export interface ModalProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the modal (rendered as the Kobalte trigger). */
  trigger?: JSX.Element;
  title: JSX.Element;
  description?: JSX.Element;
  /** Body content. */
  children?: JSX.Element;
  /** Action buttons, right-aligned in the footer. */
  actions?: JSX.Element;
  size?: "sm" | "md" | "lg";
  /** Show the corner close button (default true). */
  showClose?: boolean;
}

/** Styled wrapper around Kobalte's Dialog with title / body / actions parts. */
export function Modal(props: ModalProps) {
  const dir = useOverlayDir();
  return (
    <RtlLocale><Dialog open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
      {props.trigger && <Dialog.Trigger as="span" class="ds-modal__trigger">{props.trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay class="ds-modal__overlay" />
        <div class="ds-modal__positioner" dir={dir()}>
          <Dialog.Content role="dialog" class={["ds-modal", `ds-modal--${props.size ?? "md"}`]}>
            <div class="ds-modal__header">
              <Dialog.Title class="ds-modal__title">{props.title}</Dialog.Title>
              {props.description && <Dialog.Description class="ds-modal__description">{props.description}</Dialog.Description>}
            </div>
            {props.children && <div class="ds-modal__body">{props.children}</div>}
            {props.actions && <div class="ds-modal__actions">{props.actions}</div>}
            {props.showClose !== false && (
              <Dialog.CloseButton class="ds-modal__close" aria-label="Close"><Icon name="x" size="sm" /></Dialog.CloseButton>
            )}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog></RtlLocale>
  );
}
