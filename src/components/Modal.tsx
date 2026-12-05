import type { JSX } from "@solidjs/web";
import "./Modal.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { createDialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from "./dialog";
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

/** Dialog with title / body / actions parts, on the in-house dialog primitive (./dialog). */
export function Modal(props: ModalProps) {
  const dir = useOverlayDir();
  const d = createDialog({ open: () => props.open, defaultOpen: props.defaultOpen, onOpenChange: (v) => props.onOpenChange?.(v) });
  const content = () => <>
    {props.children && <div class="ds-modal__body">{props.children}</div>}
    {props.actions && <div class="ds-modal__actions">{props.actions}</div>}
  </>;
  return (
    <>
      <DialogTrigger dialog={d} class="ds-modal__trigger">{props.trigger}</DialogTrigger>
      <DialogPortal dialog={d}>
        <DialogOverlay dialog={d} class="ds-modal__overlay" />
        <div class="ds-modal__positioner" dir={dir()}>
          <DialogContent
            dialog={d}
            class={["ds-modal", `ds-modal--${props.size ?? "md"}`, props.class]}
            aria-labelledby={d.ids.title}
            aria-describedby={props.description ? d.ids.description : undefined}
          >
            <div class={["ds-modal__header", props.showClose !== false && "ds-modal__header--closable"]}>
              <h2 id={d.ids.title} class="ds-modal__title">{props.title}</h2>
              {props.description && <p id={d.ids.description} class="ds-modal__description">{props.description}</p>}
            </div>
            {props.onSubmit
              ? <form class="ds-modal__form" onSubmit={(e) => { e.preventDefault(); props.onSubmit!(e); }}>{content()}</form>
              : content()}
            {props.showClose !== false && (
              <button type="button" class="ds-modal__close" aria-label="Close" onClick={() => d.setOpen(false)}><Icon name="x" fallback={x} size="sm" /></button>
            )}
          </DialogContent>
        </div>
      </DialogPortal>
    </>
  );
}
