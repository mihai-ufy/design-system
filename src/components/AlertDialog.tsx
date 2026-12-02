import { AlertDialog as Kobalte } from "@kobalte/core/alert-dialog";
import type { JSX } from "@solidjs/web";
import { Button } from "./Button";
import "./Modal.css";
import "./AlertDialog.css";
import { RtlLocale } from "./rtlLocale";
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
}

/** Modal that interrupts for confirmation. No close button; outside click does not dismiss. */
export function AlertDialog(props: AlertDialogProps) {
  const dir = useOverlayDir();
  // The trigger prop is usually a Button, so the wrapper span stays out of the tab order and forwards
  // focus (e.g. when the dialog closes) to the focusable element inside it: no nested, double tab stop.
  const forwardFocus = (e: FocusEvent) => {
    if (e.target !== e.currentTarget) return;
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>("button, a[href], input, select, textarea, [tabindex]")?.focus({ preventScroll: true });
  };
  return (
    <RtlLocale><Kobalte open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
      {props.trigger && <Kobalte.Trigger as="span" class="ds-alert-dialog__trigger" tabindex={-1} role="presentation" onFocus={forwardFocus}>{props.trigger}</Kobalte.Trigger>}
      <Kobalte.Portal>
        <Kobalte.Overlay class="ds-modal__overlay ds-alert-dialog__overlay" />
        <div class="ds-modal__positioner ds-alert-dialog__positioner" dir={dir()}>
          <Kobalte.Content class="ds-alert-dialog" onInteractOutside={(e: Event) => e.preventDefault()}>
            <div class="ds-alert-dialog__header">
              <Kobalte.Title class="ds-alert-dialog__title">{props.title}</Kobalte.Title>
              {props.description && <Kobalte.Description class="ds-alert-dialog__description">{props.description}</Kobalte.Description>}
            </div>
            {props.children && <div class="ds-alert-dialog__body">{props.children}</div>}
            <div class="ds-alert-dialog__footer">
              <Kobalte.CloseButton as={Button} variant="secondary" class="ds-alert-dialog__cancel" data-autofocus onClick={() => props.onCancel?.()}>
                {props.cancelLabel ?? "Cancel"}
              </Kobalte.CloseButton>
              <Kobalte.CloseButton as={Button} variant={props.variant === "danger" ? "danger" : "primary"} class="ds-alert-dialog__action" onClick={() => props.onAction?.()}>
                {props.actionLabel ?? "Continue"}
              </Kobalte.CloseButton>
            </div>
          </Kobalte.Content>
        </div>
      </Kobalte.Portal>
    </Kobalte></RtlLocale>
  );
}
