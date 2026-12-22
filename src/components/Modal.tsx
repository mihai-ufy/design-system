import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { createDialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from "./dialog";
import { useOverlayDir } from "./overlayDir";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}`). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

const SIZES = ["sm", "md", "lg"] as const;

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
  // Only boolean `true` opens, and only a function counts as a callback: `open="yes"` used to open the
  // dialog and a non-function `onOpenChange` threw when it closed.
  const d = createDialog({
    open: () => (props.open === undefined ? undefined : props.open === true),
    defaultOpen: props.defaultOpen === true,
    onOpenChange: (v) => { if (typeof props.onOpenChange === "function") props.onOpenChange(v); },
  });
  // An unknown size drew a class with no stylesheet (no max-width); a blank part drew an empty heading
  // the dialog named itself by, an empty description/body/footer.
  const size = () => (props.size && (SIZES as readonly string[]).includes(props.size) ? props.size : "md");
  const onSubmit = () => (typeof props.onSubmit === "function" ? props.onSubmit : undefined);
  const content = () => <>
    {hasContent(props.children) && <div class="ds-modal__body">{props.children}</div>}
    {hasContent(props.actions) && <div class="ds-modal__actions">{props.actions}</div>}
  </>;
  return (
    <>
      <DialogTrigger dialog={d} class="ds-modal__trigger">{props.trigger}</DialogTrigger>
      <DialogPortal dialog={d}>
        <DialogOverlay dialog={d} class="ds-modal__overlay" />
        <div class="ds-modal__positioner" dir={dir()}>
          <DialogContent
            dialog={d}
            class={["ds-modal", `ds-modal--${size()}`, cleanClass(props.class)]}
            aria-labelledby={hasContent(props.title) ? d.ids.title : undefined}
            aria-describedby={hasContent(props.description) ? d.ids.description : undefined}
          >
            <Show when={hasContent(props.title) || hasContent(props.description)}>
              <div class={["ds-modal__header", props.showClose !== false && "ds-modal__header--closable"]}>
                {hasContent(props.title) && <h2 id={d.ids.title} class="ds-modal__title">{props.title}</h2>}
                {hasContent(props.description) && <p id={d.ids.description} class="ds-modal__description">{props.description}</p>}
              </div>
            </Show>
            {onSubmit()
              ? <form class="ds-modal__form" onSubmit={(e) => { e.preventDefault(); onSubmit()!(e); }}>{content()}</form>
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
