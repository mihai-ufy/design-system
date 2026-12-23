import { children, createEffect, createSignal, createUniqueId, omit, Show, untrack } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import { createLayer, hideOutside, lockScroll, tabbables, trapFocus } from "./layer";
import { afterExitAnimation } from "./presence";
import { useControllable } from "./useControllable";

/**
 * In-house modal dialog behind Modal, Drawer, AlertDialog and CommandMenu. The content is portaled with
 * `role="dialog"`, labelled by its title and described by its description; it and the overlay get `data-expanded` /
 * `data-closed` and stay mounted until their closing CSS animations end. While open, the rest of the page is
 * `aria-hidden` and does not scroll, Tab wraps inside the content, Escape and a press on the overlay close it, and on
 * close focus goes back to the trigger (or wherever it was before).
 *
 * Popover and DatePicker use it too: they float the content next to the trigger themselves (./floating, kept out of
 * here so Modal does not bundle the positioning code) and portal it into the trigger's dialog when it has one; with
 * `modal={false}` it leaves the page alone and also closes when focus moves outside.
 */
export interface DialogOptions {
  open: () => boolean | undefined;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export type DialogState = ReturnType<typeof createDialog>;

export function createDialog(o: DialogOptions) {
  const [open, setOpen] = useControllable(() => (typeof o.open() === "boolean" ? o.open() : undefined), o.defaultOpen === true, (v) => o.onOpenChange?.(v));
  const id = `ds-dialog-${createUniqueId()}`;
  const [trigger, setTrigger] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  /** Overlay and content: the portal stays until both have animated out. */
  const animated = new Set<HTMLElement>();
  let overlayEl: HTMLElement | undefined;
  const [exited, setExited] = createSignal(!untrack(open));
  createEffect(open, (isOpen) => {
    if (isOpen) { setExited(false); return; }
    for (const el of animated) if (!el.isConnected) animated.delete(el);
    let left = animated.size;
    if (!left) { setExited(true); return; }
    const done = () => { if (--left === 0) setExited(true); };
    const cleanups = [...animated].map((el) => afterExitAnimation(el, done));
    return () => cleanups.forEach((c) => c?.());
  });
  const dataset = () => ({ "data-expanded": open() ? "" : undefined, "data-closed": open() ? undefined : "" });
  return {
    open,
    setOpen,
    /** Open, or still animating out. */
    present: () => open() || !exited(),
    trigger,
    ids: { content: `${id}-content`, title: `${id}-title`, description: `${id}-description` },
    dataset,
    /**
     * Spread on the element that opens the dialog (a `<button>`, or a wrapper that forwards focus to one), with
     * `triggerState()`. Solid bubbles a click through a portal to where it was rendered, so a click on content portaled
     * from inside the trigger (the bubble of a Tooltip around its Button) reaches it too: only a click on the trigger's
     * own elements toggles the dialog.
     */
    triggerProps: {
      ref: setTrigger,
      onClick: (e?: MouseEvent) => { if (!e || (e.currentTarget as Node).contains(e.target as Node)) setOpen(!open()); },
    },
    triggerState: () => ({
      "aria-haspopup": "dialog" as const,
      "aria-expanded": open() ? ("true" as const) : ("false" as const),
      "aria-controls": open() ? `${id}-content` : undefined,
      ...dataset(),
    }),
    /** Registers an element that animates out before the portal goes away. */
    animate(el: HTMLElement) { animated.add(el); },
    /** The overlay (DialogOverlay registers it): a press on it keeps focus in the content. */
    overlay: () => overlayEl,
    setOverlay(el: HTMLElement) { overlayEl = el; },
  };
}

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";

/** `node` is in a dialog that is closing (animating out, about to unmount). */
const closing = (node: Element) => !!node.closest('[role="dialog"][data-closed], [role="alertdialog"][data-closed]');

/**
 * Opens the dialog. An interactive trigger (e.g. a Button) stays the only control: its wrapper is presentational, out of
 * the tab order, and hands focus (e.g. back from the closed dialog) to the control inside. Anything else (text, an icon)
 * is wrapped in a button. Renders nothing without children.
 */
export function DialogTrigger(props: { dialog: DialogState; class: string; children?: JSX.Element }) {
  const d = props.dialog;
  const trigger = children(() => props.children);
  const interactive = () => trigger.toArray().some((n) => n instanceof Element && (n.matches(FOCUSABLE) || !!n.querySelector(FOCUSABLE)));
  const forwardFocus = (e: FocusEvent) => (e.currentTarget as HTMLElement).querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
  return (
    <Show when={trigger.toArray().length > 0}>
      {interactive()
        ? <span {...d.triggerProps} class={props.class} tabindex={-1} role="presentation" onFocus={forwardFocus} {...d.dataset()}>{trigger()}</span>
        : <button {...d.triggerProps} type="button" class={props.class} {...d.triggerState()}>{trigger()}</button>}
    </Show>
  );
}

/**
 * Portals its children into `<body>` while the dialog is open or animating out. `nested`: into the dialog that holds
 * the trigger, if any, so that dialog's focus trap and stacking cover the content (popovers).
 */
export function DialogPortal(props: { dialog: DialogState; nested?: boolean; children?: JSX.Element }) {
  const mount = () => (props.nested && props.dialog.trigger()?.closest<HTMLElement>('[role="dialog"], [role="alertdialog"]')) || undefined;
  return <Show when={props.dialog.present()}><Portal mount={mount()}>{props.children}</Portal></Show>;
}

export function DialogOverlay(props: { dialog: DialogState; class?: string }) {
  return <div ref={(el) => { props.dialog.animate(el); props.dialog.setOverlay(el); }} class={props.class} {...props.dialog.dataset()} />;
}

export interface DialogContentProps extends JSX.HTMLAttributes<HTMLDivElement> {
  dialog: DialogState;
  /** Close on a press outside the content, e.g. on the overlay (default true; AlertDialog says false). */
  closeOnOutsidePress?: boolean;
  /**
   * Runs (after a paint) before focus moves into the content; `preventDefault()` to place focus yourself. Otherwise
   * focus goes to the first `[data-autofocus]` element, else the first tab stop, else the content.
   */
  onOpenAutoFocus?: (event: Event) => void;
  /** Hide the rest of the page from screen readers and keep Tab inside (default true). */
  modal?: boolean;
  /** Stop the page from scrolling (default: `modal`). */
  lockScroll?: boolean;
  ref?: (el: HTMLDivElement) => void;
}

/** The panel (`role="dialog"`). Label it: `aria-labelledby={dialog.ids.title}` on a titled dialog, else `aria-label`. */
export function DialogContent(props: DialogContentProps) {
  const d = props.dialog;
  const rest = omit(props, "dialog", "closeOnOutsidePress", "onOpenAutoFocus", "modal", "lockScroll", "ref", "onKeyDown", "children");
  const modal = () => props.modal !== false;
  const [el, setEl] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  createEffect(() => ({ open: d.open(), el: el() }), ({ open, el }) => {
    if (!open || !el) return;
    /** Where focus goes back to on close when there is no trigger: what had it before the dialog took it. */
    let before = document.activeElement as HTMLElement | null;
    const isModal = untrack(modal);
    const unlayer = createLayer(el, {
      onDismiss: () => d.setOpen(false),
      exclude: () => [d.trigger()],
      outsidePress: untrack(() => props.closeOnOutsidePress) !== false,
      outsideFocus: !isModal,
      modal: isModal,
      backdrop: d.overlay,
    });
    const unhide = isModal ? hideOutside(el) : undefined;
    const unlock = untrack(() => props.lockScroll ?? isModal) ? lockScroll() : undefined;
    // After a paint: the content is laid out, so focusing it does not jump the page.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        // Focus may have moved since the dialog opened: a menu whose item opened it has closed and given focus back
        // to its trigger (the "⋯" button), and the item that had focus is gone.
        const now = document.activeElement as HTMLElement | null;
        if (now && now !== document.body && !el.contains(now)) before = now;
        const event = new CustomEvent("ds-open-autofocus", { cancelable: true });
        const handler = untrack(() => props.onOpenAutoFocus);
        if (handler) { el.addEventListener("ds-open-autofocus", handler); el.dispatchEvent(event); el.removeEventListener("ds-open-autofocus", handler); }
        if (event.defaultPrevented || el.contains(document.activeElement)) return;
        (el.querySelector<HTMLElement>("[data-autofocus]") ?? tabbables(el)[0] ?? el).focus({ preventScroll: true });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      unlayer();
      unhide?.();
      unlock?.();
      // Give focus back, unless it has moved on to something outside the dialog in the meantime. A dialog closing in the
      // same update (an AlertDialog whose action also closes the Modal it was opened from) is not somewhere to stay in
      // or go back to: the Modal then gives focus to its own trigger.
      const restore = () => {
        const active = document.activeElement;
        if (active && active !== document.body && !el.contains(active) && !closing(active)) return;
        const target = [untrack(d.trigger), before].find((t) => t?.isConnected && t !== document.body && !closing(t));
        target?.focus({ preventScroll: true });
      };
      restore();
      // A press on the overlay closes it before its own `mousedown`, which then drops that focus to <body>: once more after it.
      setTimeout(() => { if (document.activeElement === document.body) restore(); });
    };
  });
  return (
    <div
      ref={(e) => { setEl(e); d.animate(e); props.ref?.(e); }}
      id={d.ids.content}
      role="dialog"
      tabindex={-1}
      {...d.dataset()}
      {...rest}
      onKeyDown={(e) => {
        if (modal()) trapFocus(e, e.currentTarget as HTMLElement);
        if (typeof props.onKeyDown === "function") props.onKeyDown(e);
      }}
    >
      {props.children}
    </div>
  );
}
