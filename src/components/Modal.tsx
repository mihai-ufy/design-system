import { Dialog } from "@kobalte/core/dialog";
import { children } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { RtlLocale } from "./rtlLocale";
import { useOverlayDir } from "./overlayDir";

export interface ModalProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Opens the modal. An interactive element (e.g. a Button) stays the only control: its wrapper is
   * presentational. Anything else (text, an icon) is wrapped in a button.
   */
  trigger?: JSX.Element;
  title: JSX.Element;
  description?: JSX.Element;
  /** Body content. */
  children?: JSX.Element;
  /** Action buttons, right-aligned in the footer. */
  actions?: JSX.Element;
  /**
   * Wraps body and actions in one `<form>`, so a `type="submit"` button in `actions` submits the
   * fields in the body (and Enter in a field does too). Called with default submission prevented.
   */
  onSubmit?: (e: SubmitEvent) => void;
  size?: "sm" | "md" | "lg";
  /** Show the corner close button (default true). */
  showClose?: boolean;
  /** Class for the dialog panel. */
  class?: string;
}

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";

/** Styled wrapper around Kobalte's Dialog with title / body / actions parts. */
export function Modal(props: ModalProps) {
  const dir = useOverlayDir();
  const trigger = children(() => props.trigger);
  const interactive = () => trigger.toArray().some((n) => n instanceof Element && (n.matches(FOCUSABLE) || !!n.querySelector(FOCUSABLE)));
  // Kobalte restores focus to the trigger on close; the presentational wrapper hands it to the control inside.
  const forwardFocus = (e: FocusEvent) => (e.currentTarget as HTMLElement).querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
  const content = () => <>
    {props.children && <div class="ds-modal__body">{props.children}</div>}
    {props.actions && <div class="ds-modal__actions">{props.actions}</div>}
  </>;
  return (
    <RtlLocale><Dialog open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
      {trigger.toArray().length > 0 && (interactive()
        ? <Dialog.Trigger as="span" class="ds-modal__trigger" tabindex={-1} role="presentation" onFocus={forwardFocus}>{trigger()}</Dialog.Trigger>
        : <Dialog.Trigger class="ds-modal__trigger">{trigger()}</Dialog.Trigger>)}
      <Dialog.Portal>
        <Dialog.Overlay class="ds-modal__overlay" />
        <div class="ds-modal__positioner" dir={dir()}>
          <Dialog.Content role="dialog" class={["ds-modal", `ds-modal--${props.size ?? "md"}`, props.class]}>
            <div class="ds-modal__header">
              <Dialog.Title class="ds-modal__title">{props.title}</Dialog.Title>
              {props.description && <Dialog.Description class="ds-modal__description">{props.description}</Dialog.Description>}
            </div>
            {props.onSubmit
              ? <form class="ds-modal__form" onSubmit={(e) => { e.preventDefault(); props.onSubmit!(e); }}>{content()}</form>
              : content()}
            {props.showClose !== false && (
              <Dialog.CloseButton class="ds-modal__close" aria-label="Close"><Icon name="x" fallback={x} size="sm" /></Dialog.CloseButton>
            )}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog></RtlLocale>
  );
}
