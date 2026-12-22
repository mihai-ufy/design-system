import type { JSX } from "@solidjs/web";
import { Button } from "./Button";
import "./Modal.css";
import "./AlertDialog.css";
import { createDialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from "./dialog";
import { useOverlayDir } from "./overlayDir";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Modal. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}`). As in Modal. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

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
  // Only boolean `true` opens, and only a function counts as a callback: `open="yes"` used to open the
  // dialog, and a non-function `onOpenChange` threw when it closed. As in Modal.
  const d = createDialog({
    open: () => (props.open === undefined ? undefined : props.open === true),
    defaultOpen: props.defaultOpen === true,
    onOpenChange: (v) => { if (typeof props.onOpenChange === "function") props.onOpenChange(v); },
  });
  const onAction = () => (typeof props.onAction === "function" ? props.onAction : undefined);
  const onCancel = () => (typeof props.onCancel === "function" ? props.onCancel : undefined);
  // A blank or non-function callback must not trap the dialog open: the close runs either way.
  const cancel = () => { onCancel()?.(); d.setOpen(false); };
  const act = () => { onAction()?.(); d.setOpen(false); };
  // A blank part draws nothing, as in Modal: a whitespace description left an empty <p> that
  // aria-describedby named, and blank labels left invisible empty buttons.
  const cancelLabel = () => (hasContent(props.cancelLabel) ? props.cancelLabel : "Cancel");
  const actionLabel = () => (hasContent(props.actionLabel) ? props.actionLabel : "Continue");
  return (
    <>
      <DialogTrigger dialog={d} class="ds-modal__trigger">{props.trigger}</DialogTrigger>
      <DialogPortal dialog={d}>
        <DialogOverlay dialog={d} class="ds-modal__overlay ds-alert-dialog__overlay" />
        <div class="ds-modal__positioner ds-alert-dialog__positioner" dir={dir()}>
          <DialogContent
            dialog={d}
            role="alertdialog"
            class={["ds-alert-dialog", cleanClass(props.class)]}
            closeOnOutsidePress={false}
            aria-labelledby={hasContent(props.title) ? d.ids.title : undefined}
            aria-describedby={hasContent(props.description) ? d.ids.description : undefined}
          >
            {(hasContent(props.title) || hasContent(props.description)) && (
              <div class="ds-alert-dialog__header">
                {hasContent(props.title) && <h2 id={d.ids.title} class="ds-alert-dialog__title">{props.title}</h2>}
                {hasContent(props.description) && <p id={d.ids.description} class="ds-alert-dialog__description">{props.description}</p>}
              </div>
            )}
            {hasContent(props.children) && <div class="ds-alert-dialog__body">{props.children}</div>}
            <div class="ds-alert-dialog__footer">
              {/* The safe choice takes focus on open. */}
              <Button variant="secondary" class="ds-alert-dialog__cancel" data-autofocus onClick={cancel}>
                {cancelLabel()}
              </Button>
              <Button variant={props.variant === "danger" ? "danger" : "primary"} class="ds-alert-dialog__action" onClick={act}>
                {actionLabel()}
              </Button>
            </div>
          </DialogContent>
        </div>
      </DialogPortal>
    </>
  );
}
