import { Show, createEffect, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Drawer.css";
import "./SwipeableDrawer.css";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { x } from "@neaguio/design-system-icons/glyphs";
import { createDialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from "./dialog";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import { cleanClass } from "./sanitize";

export interface SwipeableDrawerProps {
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
  /** "start"/"end" follow the text direction; "left"/"right" are physical. Default "end"; any other value reads as "end". */
  side?: "start" | "end" | "left" | "right" | "bottom";
  /** Only boolean `true` counts: the closed drawer cannot be dragged open from its edge strip. Default false. */
  disableSwipeToOpen?: boolean;
  /** Only boolean `true` counts: an open panel does not follow a drag towards its edge. Default false. */
  disableSwipeToClose?: boolean;
  /** Width (or, for a bottom drawer, height) of the invisible strip along the edge that drags the drawer open. Default 20. A non-finite or negative value reads as 20. */
  swipeAreaWidth?: number;
  /** Runs before focus moves into the drawer on open; call `event.preventDefault()` to place focus yourself. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Class for the drawer panel. */
  class?: string;
}

const SIDES = ["start", "end", "left", "right", "bottom"] as const;
/** A drag becomes a swipe once it travels this far along the panel's axis, past its perpendicular travel. */
const DRAG_START = 8;
/** A swipe strip opens the drawer once the drag travels this far towards the edge. */
const OPEN_DISTANCE = 40;
/** A flick faster than this (px/ms) counts as a swipe even over a shorter distance. */
const MIN_VELOCITY = 0.3;

/** A known side, or "end": an unknown one drew a `ds-drawer--<unknown>` class no stylesheet styles. */
const sideOf = (v: unknown): (typeof SIDES)[number] => (SIDES as readonly unknown[]).includes(v) ? (v as (typeof SIDES)[number]) : "end";

/** A non-finite or negative swipe width reads as the default 20. */
const swipeWidthOf = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 20);

/**
 * A `Drawer` that a touch or pen drag can close (and, from a strip along its edge, open): the panel follows
 * the drag towards its edge and snaps back, or closes once the drag passes a third of the panel, or a flick
 * past `MIN_VELOCITY` px/ms; the strip opens once dragged past `OPEN_DISTANCE` or flicked. Mouse drags never
 * swipe, so text selection and scrolling keep working; the vertical scroll of the panel body is untouched on
 * side drawers. Keyboard and overlay behaviour are `Drawer`'s: Escape, the overlay press and the close button
 * close it, and focus returns to the trigger. Only boolean `true` disables a swipe direction.
 */
export function SwipeableDrawer(props: SwipeableDrawerProps) {
  const dir = useOverlayDir();
  // Only boolean `true` opens, and only a function counts as a callback, as in Modal.
  const d = createDialog({
    open: () => (props.open === undefined ? undefined : props.open === true),
    defaultOpen: props.defaultOpen === true,
    onOpenChange: (v) => { if (typeof props.onOpenChange === "function") props.onOpenChange(v); },
  });
  const side = () => {
    const s = sideOf(props.side);
    return s === "bottom" ? s : resolvePlacement(s, dir());
  };
  const isBottom = () => side() === "bottom";
  // Sign of the closing travel on the axis: a right panel closes towards +X, a left panel towards -X.
  const closeSign = () => (side() === "left" ? -1 : 1);
  const swipeAreaWidth = () => swipeWidthOf(props.swipeAreaWidth);
  const disableOpen = () => props.disableSwipeToOpen === true;
  const disableClose = () => props.disableSwipeToClose === true;

  let panel: HTMLDivElement | undefined;
  // Distance dragged towards the edge, in px. Kept through the closing animation (whose `from` is the current
  // transform) and cleared once the portal has gone, so a later open starts from the edge.
  const [offset, setOffset] = createSignal(0);
  const [dragging, setDragging] = createSignal(false);
  createEffect(() => d.present(), (present) => { if (!present) { setOffset(0); setDragging(false); } });

  // The extent a third of which closes: the panel's measured size, or its CSS cap when jsdom has no layout.
  const extent = () => (isBottom() ? panel?.clientHeight : panel?.clientWidth)
    || (isBottom() ? 320 : Math.min(420, typeof window !== "undefined" ? window.innerWidth : 420));
  const clampOffset = (v: number) => Math.min(extent(), Math.max(0, v));

  // Panel drag: candidate until the axis wins by DRAG_START, then the panel follows the finger.
  let startX = 0, startY = 0;
  let lastDelta = 0, lastTime = 0;
  let candidate = false, captured = false;
  const releaseCapture = (e: PointerEvent) => {
    if (captured) { try { panel?.releasePointerCapture(e.pointerId); } catch { /* already released */ } captured = false; }
  };
  const onPanelPointerDown: JSX.EventHandler<HTMLDivElement, PointerEvent> = (e) => {
    if (disableClose() || e.pointerType === "mouse" || e.isPrimary === false || candidate) return;
    startX = e.clientX; startY = e.clientY; lastDelta = 0; lastTime = e.timeStamp;
    candidate = true;
  };
  const onPanelPointerMove: JSX.EventHandler<HTMLDivElement, PointerEvent> = (e) => {
    if (!candidate) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    const axis = isBottom() ? dy : dx, perp = isBottom() ? dx : dy;
    if (!dragging()) {
      if (Math.abs(axis) < DRAG_START || Math.abs(perp) > Math.abs(axis)) { candidate = false; return; }
      // Only now take capture: before the threshold the press is still a tap, and a captured tap would
      // retarget the click away from the control that was pressed.
      try { panel?.setPointerCapture(e.pointerId); captured = true; } catch { /* capture is best-effort */ }
      setDragging(true);
    }
    lastDelta = closeSign() * axis; lastTime = e.timeStamp;
    setOffset(clampOffset(closeSign() * axis));
  };
  const endPanelDrag = (e: PointerEvent, cancelled: boolean) => {
    if (!candidate) return;
    candidate = false;
    const wasDragging = dragging();
    setDragging(false);
    releaseCapture(e);
    if (!wasDragging) return;
    const dt = e.timeStamp - lastTime;
    const velocity = dt > 0 ? (closeSign() * (isBottom() ? e.clientY - startY : e.clientX - startX) - lastDelta) / dt : 0;
    if (!cancelled && (offset() > extent() / 3 || velocity > MIN_VELOCITY)) d.setOpen(false);
    else setOffset(0);
  };

  // Edge strip drag: a press on the strip, dragged towards the edge, opens on release. No live follow:
  // the panel is not mounted while closed, and MUI opens from the swipe on release too.
  let stripEl: HTMLDivElement | undefined;
  let stripX = 0, stripY = 0, stripDelta = 0, stripTime = 0;
  let stripCandidate = false, stripCaptured = false;
  const onStripPointerDown: JSX.EventHandler<HTMLDivElement, PointerEvent> = (e) => {
    if (e.pointerType === "mouse" || e.isPrimary === false || stripCandidate) return;
    stripX = e.clientX; stripY = e.clientY; stripDelta = 0; stripTime = e.timeStamp;
    stripCandidate = true;
  };
  const onStripPointerMove: JSX.EventHandler<HTMLDivElement, PointerEvent> = (e) => {
    if (!stripCandidate) return;
    const dx = e.clientX - stripX, dy = e.clientY - stripY;
    if (!stripCaptured && Math.abs(isBottom() ? dy : dx) > 4) {
      try { e.currentTarget.setPointerCapture(e.pointerId); stripCaptured = true; } catch { /* capture is best-effort */ }
    }
    stripDelta = -closeSign() * (isBottom() ? dy : dx); stripTime = e.timeStamp;
  };
  const endStripDrag = (e: PointerEvent, cancelled: boolean) => {
    if (!stripCandidate) return;
    stripCandidate = false;
    if (stripCaptured) { try { stripEl?.releasePointerCapture(e.pointerId); } catch { /* already released */ } stripCaptured = false; }
    if (cancelled) return;
    const dx = e.clientX - stripX, dy = e.clientY - stripY;
    const opening = -closeSign() * (isBottom() ? dy : dx);
    const dt = e.timeStamp - stripTime;
    const velocity = dt > 0 ? (opening - stripDelta) / dt : 0;
    if (opening > OPEN_DISTANCE || velocity > MIN_VELOCITY) d.setOpen(true);
  };

  const transform = () => (offset() ? (isBottom() ? `translateY(${offset()}px)` : `translateX(${closeSign() * offset()}px)`) : undefined);

  return (
    <>
      <DialogTrigger dialog={d} class="ds-modal__trigger">{props.trigger}</DialogTrigger>
      <DialogPortal dialog={d}>
        <DialogOverlay dialog={d} class="ds-modal__overlay" />
        <DialogContent
          dialog={d}
          ref={(el) => { panel = el; }}
          class={["ds-drawer", `ds-drawer--${side()}`, "ds-swipeable-drawer", dragging() && "ds-swipeable-drawer--dragging", cleanClass(props.class)]}
          style={{ transform: transform() }}
          onPointerDown={onPanelPointerDown}
          onPointerMove={onPanelPointerMove}
          onPointerUp={(e) => endPanelDrag(e, false)}
          onPointerCancel={(e) => endPanelDrag(e, true)}
          dir={dir()}
          aria-labelledby={d.ids.title}
          aria-describedby={props.description ? d.ids.description : undefined}
          onOpenAutoFocus={(e) => props.onOpenAutoFocus?.(e)}
        >
          <div class="ds-drawer__header">
            <h2 id={d.ids.title} class="ds-drawer__title">{props.title}</h2>
            {props.description && <p id={d.ids.description} class="ds-drawer__description">{props.description}</p>}
          </div>
          <div class="ds-drawer__body">{props.children}</div>
          {props.actions && <div class="ds-drawer__actions">{props.actions}</div>}
          <button type="button" class="ds-modal__close" aria-label="Close" onClick={() => d.setOpen(false)}><Icon name="x" fallback={x} size="sm" /></button>
        </DialogContent>
      </DialogPortal>
      <Show when={!d.present() && !disableOpen()}>
        <div
          class={["ds-swipeable-drawer__swipe", `ds-swipeable-drawer__swipe--${side()}`]}
          style={isBottom() ? { height: `${swipeAreaWidth()}px` } : { width: `${swipeAreaWidth()}px` }}
          ref={(el) => { stripEl = el; }}
          aria-hidden="true"
          tabindex={-1}
          onPointerDown={onStripPointerDown}
          onPointerMove={onStripPointerMove}
          onPointerUp={(e) => endStripDrag(e, false)}
          onPointerCancel={(e) => endStripDrag(e, true)}
        />
      </Show>
    </>
  );
}
