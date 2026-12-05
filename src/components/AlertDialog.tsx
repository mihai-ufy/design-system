import type { JSX } from "@solidjs/web";
import { Button } from "./Button";
import "./Modal.css";
import "./AlertDialog.css";
import { createDialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from "./dialog";
import { useOverlayDir } from "./overlayDir";

export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog. */
  trigger?: JSX.Element;
  title: JSX.Element;
  description?: JSX.Element;
  /** Optional extra content between the description and the buttons. */
  children?: JSX.Element;
  cancelLabel?: JSX.Element;
  actionLabel?: JSX.Element;
  /** "danger" styles the action button as destructive. */
  variant?: "default" | "danger";
  onAction?: () => void;
  onCancel?: () => void;
  /** Class for the dialog panel. */
  class?: string;
}

/** Modal that interrupts for confirmation. No close button; outside click does not dismiss. */
export function AlertDialog(props: AlertDialogProps) {
  const dir = useOverlayDir();
  const d = createDialog({ open: () => props.open, defaultOpen: props.defaultOpen, onOpenChange: (v) => props.onOpenChange?.(v) });
  return (
    <>
      <DialogTrigger dialog={d} class="ds-alert-dialog__trigger">{props.trigger}</DialogTrigger>
      <DialogPortal dialog={d}>
        <DialogOverlay dialog={d} class="ds-modal__overlay ds-alert-dialog__overlay" />
        <div class="ds-modal__positioner ds-alert-dialog__positioner" dir={dir()}>
          <DialogContent
            dialog={d}
            role="alertdialog"
            class={["ds-alert-dialog", props.class]}
            closeOnOutsidePress={false}
            aria-labelledby={d.ids.title}
            aria-describedby={props.description ? d.ids.description : undefined}
          >
            <div class="ds-alert-dialog__header">
              <h2 id={d.ids.title} class="ds-alert-dialog__title">{props.title}</h2>
              {props.description && <p id={d.ids.description} class="ds-alert-dialog__description">{props.description}</p>}
            </div>
            {props.children && <div class="ds-alert-dialog__body">{props.children}</div>}
            <div class="ds-alert-dialog__footer">
              {/* The safe choice takes focus on open. */}
              <Button variant="secondary" class="ds-alert-dialog__cancel" data-autofocus onClick={() => { props.onCancel?.(); d.setOpen(false); }}>
                {props.cancelLabel ?? "Cancel"}
              </Button>
              <Button variant={props.variant === "danger" ? "danger" : "primary"} class="ds-alert-dialog__action" onClick={() => { props.onAction?.(); d.setOpen(false); }}>
                {props.actionLabel ?? "Continue"}
              </Button>
            </div>
          </DialogContent>
        </div>
      </DialogPortal>
    </>
  );
}
