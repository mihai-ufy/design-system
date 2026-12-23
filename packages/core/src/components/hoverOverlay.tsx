import { createEffect, createSignal, omit, onCleanup, Show, untrack } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import type { Direction } from "./Direction";
import { createFloating, type Placement } from "./floating";
import { coveredByModal, layerMark, layerOpenedSince, onLayersChange } from "./layer";
import { afterExitAnimation } from "./presence";
import { useControllable } from "./useControllable";

/**
 * In-house primitive behind Tooltip and the hover cards (ContextCard, InlineCitationCard): content that opens while the pointer
 * rests on, or focus is in, a trigger:
 *
 * - trigger and content get `data-expanded` / `data-closed`; the content is portaled and stays mounted until its
 *   closing CSS animation ends;
 * - the content is positioned by ./floating (flip and shift inside the viewport) and exposes
 *   `--ds-floating-transform-origin`, the side it grows from, for the scale-in keyframes;
 * - the pointer may cross from the trigger to the content (WCAG 1.4.13): a safe area between the two keeps it open;
 * - Escape (marked handled, so an enclosing Modal stays open) and a press outside close it; a layer opened after it (a
 *   Select's list, a Menu, a dialog) gets Escape first, and a modal dialog opened over its trigger closes it;
 * - cards: Tab from the trigger moves into the open content, Tab past its last control moves on to what follows the
 *   trigger and Shift+Tab from its first control goes back to the trigger, as if the content sat right after it.
 *
 * Inside a dialog (Modal, Drawer, Popover, ...) the content is portaled into that dialog instead of `<body>`, so the
 * dialog's focus trap, outside-press dismissal and `aria-hidden` on the rest of the page leave it alone. It uses
 * `position: fixed`, so the dialog's `overflow` does not clip it.
 */
export interface HoverOverlayOptions {
  /**
   * `tooltip`: focus opens at once; a click on the trigger, blur and scrolling close at once (the scroll that only
   * reveals a just-focused trigger does not: Tabbing to a below-fold trigger scrolls it into view, and that reveal
   * must not kill the tooltip the focus just opened); one tooltip is open at
   * a time, and hovering another while one is open (or just after) skips its open delay.
   * `card`: focus also waits for `openDelay`, blur for `closeDelay`.
   */
  kind: "tooltip" | "card";
  open?: () => boolean | undefined;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: () => boolean | undefined;
  /**
   * Tooltip only (a toggletip): a click or tap on the trigger opens it, or keeps it open if it already is, and a second
   * one closes it. Opened that way it stays until Escape, a press outside, scrolling, focus moving on or another tooltip
   * opening, not just until the pointer leaves, and touch screens, which have no hover, can show it too.
   */
  toggle?: () => boolean | undefined;
  openDelay: () => number;
  closeDelay: () => number;
}

export interface HoverOverlayContentProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Physical placement (resolve logical `start`/`end` first); `-start`/`-end` alignments follow `dir`. */
  placement: Placement;
  /** Distance from the trigger, in px. */
  gutter: number;
  dir: Direction;
}

/** How long after a tooltip closes another one opens without its delay. */
const SKIP_DELAY = 300;
/** Closes the open tooltip, if any (one tooltip at a time). */
let closeOpenTooltip: (() => void) | undefined;
let skipDelayUntil = 0;

type Side = "top" | "bottom" | "left" | "right";

/** The far half of the trigger, the gap and the content: where the pointer may travel without closing it. */
function safeArea(placement: Placement, a: DOMRect, f: DOMRect): [number, number][] {
  const side = placement.split("-")[0] as Side;
  if (side === "top" || side === "bottom") {
    const cy = a.top + a.height / 2;
    const [near, far] = side === "top" ? [f.bottom, f.top] : [f.top, f.bottom];
    return [[a.left, cy], [f.left, near], [f.left, far], [f.right, far], [f.right, near], [a.right, cy]];
  }
  const cx = a.left + a.width / 2;
  const [near, far] = side === "left" ? [f.right, f.left] : [f.left, f.right];
  return [[cx, a.top], [near, f.top], [far, f.top], [far, f.bottom], [near, f.bottom], [cx, a.bottom]];
}

const TABBABLE =
  'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]:not([contenteditable="false"])';

/** Elements in `root` that Tab stops on, in document order (not disabled, hidden or `tabindex="-1"`). */
function tabbables(root: ParentNode) {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && !el.closest("[hidden], [inert]") &&
      !(el instanceof HTMLInputElement && el.type === "hidden"),
  );
}

function inPolygon(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function createHoverOverlay(o: HoverOverlayOptions) {
  const tooltip = o.kind === "tooltip";
  const [open, setOpen] = useControllable(() => (typeof o.open?.() === "boolean" ? o.open() : undefined), o.defaultOpen === true, (v) => o.onOpenChange?.(v));
  const [trigger, setTrigger] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [content, setContent] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  let placement: Placement = "top";
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  /** The pointer is over the trigger, the content or the safe area between them. */
  let hovering = false;
  /** Focus is in the trigger or the content, and did not arrive by a click (a click is hovering). */
  let focused = false;
  /** Focus just landed and opened this tooltip: the browser's scroll to reveal it (its scrollable ancestors too) is
   * still coming, and it must not kill the tooltip. Only the first scroll after the focus-in is excused. */
  let focusScrollPending = false;
  let pointerDown = false;
  /**
   * Escape dismissed it: it stays closed until the pointer leaves or focus moves on (WCAG 1.4.13), even when the pointer
   * "enters" the trigger without moving (the overlay of a dialog over it went away).
   */
  let dismissed = false;
  /** A click on a toggletip's trigger opened it (or kept it open): the pointer leaving does not close it. */
  let pinned = false;
  /**
   * The last press was on the trigger or the content, with no key since. On touch the focus change of a tap comes after
   * pointerup, so `pointerDown` is already false by then.
   */
  let pressedWithin = false;
  /** When the pointer last went down or up on the trigger: focus right after a press is the press's, not the keyboard's. */
  let lastPointerAt = 0;

  const cancelOpen = () => { clearTimeout(openTimer); openTimer = undefined; };
  const cancelClose = () => { clearTimeout(closeTimer); closeTimer = undefined; };
  const hide = () => {
    pinned = false;
    focusScrollPending = false;
    cancelOpen(); cancelClose();
    if (closeOpenTooltip === hide) { closeOpenTooltip = undefined; skipDelayUntil = Date.now() + SKIP_DELAY; }
    if (open()) setOpen(false);
  };
  const show = () => {
    cancelOpen(); cancelClose();
    const t = trigger();
    // Its open delay ran out after a modal opened over the trigger.
    if (o.disabled?.() || (t && coveredByModal(t))) return false;
    if (tooltip) { if (closeOpenTooltip !== hide) closeOpenTooltip?.(); closeOpenTooltip = hide; }
    if (!open()) setOpen(true);
    return true;
  };
  const scheduleOpen = (immediate: boolean) => {
    cancelClose();
    if (open() || openTimer || o.disabled?.()) return;
    const warm = tooltip && (!!closeOpenTooltip || Date.now() < skipDelayUntil);
    if (immediate || warm || o.openDelay() <= 0) show();
    else openTimer = setTimeout(show, o.openDelay());
  };
  // Disabled while open (or born disabled, `defaultOpen`): close at once. `show` already refuses a disabled
  // one, so without this an open overlay would outlive its `disabled`. Controlled `open` only reports the close.
  createEffect(() => [o.disabled?.(), open()], ([d, isOpen]) => { if (d && isOpen) hide(); });

  /** Pointer and focus are both gone: close, after `closeDelay` unless `immediate`. */
  const release = (immediate = false) => {
    if (hovering || focused || (pinned && open())) return;
    cancelOpen();
    if (!open()) return;
    if (immediate || o.closeDelay() <= 0) hide();
    else closeTimer ??= setTimeout(hide, o.closeDelay());
  };

  const within = (node: EventTarget | null) =>
    node instanceof Node && (!!trigger()?.contains(node) || !!content()?.contains(node));
  const inSafeArea = (e: PointerEvent) => {
    const t = trigger(), c = content();
    return !!t && !!c && open() && inPolygon(e.clientX, e.clientY, safeArea(placement, t.getBoundingClientRect(), c.getBoundingClientRect()));
  };
  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    hovering = true;
    if (e.currentTarget !== trigger()) cancelClose();
    else if (!dismissed) scheduleOpen(false);
  };
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType === "touch" || within(e.relatedTarget) || inSafeArea(e)) return;
    hovering = false;
    dismissed = false;
    release();
  };
  const onPointerDown = () => {
    pointerDown = true;
    pressedWithin = true;
    lastPointerAt = Date.now();
    document.addEventListener("pointerup", () => { pointerDown = false; lastPointerAt = Date.now(); }, { once: true });
  };
  const onFocusIn = (e: FocusEvent) => {
    if (focused || pointerDown) return;
    focused = true;
    // Keyboard focus (no press just before it) is what the browser scrolls to reveal; a press's focus is not.
    if (e.currentTarget === trigger()) { if (Date.now() - lastPointerAt > 500) focusScrollPending = true; scheduleOpen(tooltip); }
  };
  const onFocusOut = (e: FocusEvent) => {
    if (within(e.relatedTarget)) return;
    focused = false;
    focusScrollPending = false;
    dismissed = false;
    // A press on the bubble itself (to select its text) takes focus from the trigger in Chrome: that keeps it pinned.
    if (!pressedWithin) pinned = false;
    release(tooltip);
  };
  // Cards are portaled away from their trigger, so the browser's Tab order skips them: bridge it by hand.
  const onTriggerKeyDown = (e: KeyboardEvent) => {
    const c = content();
    if (tooltip || e.key !== "Tab" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || !open() || !c) return;
    const first = tabbables(c)[0];
    if (!first) return;
    e.preventDefault();
    first.focus();
  };
  const onContentKeyDown = (e: KeyboardEvent) => {
    const t = trigger(), c = content();
    if (tooltip || e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || !t || !c) return;
    const items = tabbables(c);
    if (e.shiftKey) {
      if (e.target !== items[0]) return;
      e.preventDefault();
      t.focus();
      return;
    }
    if (e.target !== items[items.length - 1]) return;
    // The next stop after the trigger, within the enclosing dialog if any (its focus trap would refuse the rest).
    const scope = t.closest('[role="dialog"], [role="alertdialog"]') ?? t.ownerDocument;
    const next = tabbables(scope).find((el) =>
      !c.contains(el) && !t.contains(el) && !!(t.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
    if (!next) return;
    e.preventDefault();
    next.focus();
  };

  // Document listeners while open: leaving the safe area, Escape, a press outside and (tooltips) scrolling.
  createEffect(open, (isOpen) => {
    // Closed some other way (a controlled `open` set to false): no longer pinned.
    if (!isOpen) { pinned = false; return; }
    const mark = layerMark();
    const onMove = (e: PointerEvent) => {
      if (!hovering || e.pointerType === "touch" || within(e.target) || inSafeArea(e)) return;
      hovering = false;
      release();
    };
    const onKey = (e: KeyboardEvent) => {
      pressedWithin = false;
      // A list, menu or dialog that opened after this one is on top of it: Escape is theirs.
      if (e.key !== "Escape" || e.defaultPrevented || layerOpenedSince(mark)) return;
      e.preventDefault();
      const refocus = within(document.activeElement) && !trigger()?.contains(document.activeElement);
      hovering = false;
      dismissed = true;
      hide();
      // Focus was in the closing content: give it back to the trigger, without reopening.
      if (refocus) { focused = true; trigger()?.focus(); }
    };
    const onPress = (e: PointerEvent) => { if (!within(e.target)) { pressedWithin = false; hovering = false; hide(); } };
    const onScroll = (e: Event) => {
      const t = trigger(); if (!t || !(e.target instanceof Node) || !e.target.contains(t)) return;
      // The first scroll after a focus-in is the browser revealing the trigger (geometry is no guide: it scrolls
      // even when the trigger itself was already in view, to show its scrollable ancestors). Excuse it once;
      // any later scroll is the user's and closes the tooltip as before.
      if (focusScrollPending) { focusScrollPending = false; return; }
      hide();
    };
    // A modal dialog opened over the trigger (from the keyboard, with the pointer still resting on it): close, or it
    // would sit under the dialog's overlay, hidden from screen readers.
    const stopWatching = onLayersChange(() => {
      const t = trigger();
      if (t && coveredByModal(t)) { hovering = false; focused = false; hide(); }
    });
    document.addEventListener("pointermove", onMove, true);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPress, true);
    if (tooltip) window.addEventListener("scroll", onScroll, true);
    return () => {
      stopWatching();
      document.removeEventListener("pointermove", onMove, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPress, true);
      window.removeEventListener("scroll", onScroll, true);
    };
  });

  onCleanup(() => {
    cancelOpen(); cancelClose();
    if (closeOpenTooltip === hide) closeOpenTooltip = undefined;
  });

  const dataset = () => ({ "data-expanded": open() ? "" : undefined, "data-closed": open() ? undefined : "" });

  /** Spread on the trigger element, with `dataset()`. */
  const triggerProps = {
    ref: setTrigger,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onFocusIn,
    onFocusOut,
    onKeyDown: onTriggerKeyDown,
    // A click on a tooltip's trigger acts on it: get out of the way until the pointer comes back. A toggletip's trigger
    // is there to show it: the click pins it open, or closes it if a click had pinned it.
    onClick: () => {
      if (!tooltip) return;
      if (o.toggle?.() && !(pinned && open())) { pinned = show(); return; }
      hovering = false; focused = false; hide();
    },
  };

  function Content(props: HoverOverlayContentProps) {
    const rest = omit(props, "placement", "gutter", "dir", "style", "children");
    // `exited` turns true once the closing animation has finished; until then the closed content stays mounted.
    const [exited, setExited] = createSignal(!untrack(open));
    createEffect(() => ({ isOpen: open(), el: content() }), ({ isOpen, el }) => {
      if (isOpen) { setExited(false); return; }
      if (!el) { setExited(true); return; }
      return afterExitAnimation(el, () => setExited(true));
    });
    createFloating(trigger, content, () => ({
      placement: props.placement, gutter: props.gutter, dir: props.dir, onPlacement: (p) => { placement = p; },
    }));
    // Where to portal: the enclosing dialog, else <body>. Inside another portal (a Modal's content) the trigger is still
    // in a detached subtree on first render, so wait until it is in the document; the host is then fixed, because
    // moving a Portal to another mount leaves a stale copy of its content behind.
    const [host, setHost] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
    createEffect(trigger, (t) => {
      if (!t || untrack(host)) return;
      let frame = 0;
      const find = () => {
        if (t.isConnected) setHost(t.closest<HTMLElement>('[role="dialog"], [role="alertdialog"]') ?? t.ownerDocument.body);
        else frame = requestAnimationFrame(find);
      };
      find();
      return () => cancelAnimationFrame(frame);
    });
    return (
      <Show when={(open() || !exited()) && host()}>
        <Portal mount={host()}>
          <div
            ref={setContent}
            dir={props.dir}
            {...dataset()}
            {...rest}
            style={{ position: "fixed", left: 0, top: 0, ...(props.style as JSX.CSSProperties | undefined) }}
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            onPointerDown={onPointerDown}
            onFocusIn={onFocusIn}
            onFocusOut={onFocusOut}
            onKeyDown={onContentKeyDown}
          >
            {props.children}
          </div>
        </Portal>
      </Show>
    );
  }

  return { open, trigger, triggerProps, dataset, Content };
}
