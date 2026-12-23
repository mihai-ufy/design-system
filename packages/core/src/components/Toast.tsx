import { createEffect, createSignal, createUniqueId, For, onCleanup, type Accessor, type Setter } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { x } from "@neaguio/design-system-icons/glyphs";
import { Button } from "./Button";
import { useOverlayDir } from "./overlayDir";
import { afterExitAnimation } from "./presence";
import "./Toast.css";

export type ToastType = "default" | "success" | "error" | "info" | "warning";

export interface ToastProps {
  title?: JSX.Element;
  description?: JSX.Element;
  /** Toast tone. Any other value reads as "default". */
  type?: ToastType;
  /** Optional action button label. */
  action?: string;
  /** Called when the action button is pressed; the toast then dismisses. */
  onAction?: () => void;
  /** Auto-dismiss delay in ms (default 5000); `Infinity` keeps the toast until it is dismissed. A negative delay dismisses at once and `NaN` reads as the default. */
  duration?: number;
}

/** Toasts shown at once; the rest wait in order. */
const LIMIT = 5;
/** Pixels a toast must be dragged in the swipe direction to dismiss it. */
const SWIPE_THRESHOLD = 50;

const TYPES = ["default", "success", "error", "info", "warning"] as const;
/** A known tone, or "default": an unknown one drew a `ds-toast--<unknown>` class no stylesheet styles. */
const typeOf = (v: unknown): ToastType => (TYPES as readonly unknown[]).includes(v) ? (v as ToastType) : "default";

interface Entry {
  id: number;
  p: ToastProps;
  open: Accessor<boolean>;
  setOpen: Setter<boolean>;
  /** Mounted views (one per `<Toaster>` showing it). */
  views: number;
}

// Module-level store, so `toast.show` works from anywhere, before or after a `<Toaster>` mounts. `entries` is the
// current list; the signal tells the toasters.
let entries: Entry[] = [];
let nextId = 0;
const [list, setList] = createSignal(entries, { ownedWrite: true });
const commit = (next: Entry[]) => setList(entries = next);
const remove = (id: number) => commit(entries.filter((e) => e.id !== id));

/** A shown toast animates out, then goes; a queued one goes at once. */
function dismiss(id: number): number {
  const e = entries.find((e) => e.id === id);
  if (e?.views) e.setOpen(false);
  else if (e) remove(id);
  return id;
}

/** Mount once near the app root. Renders toasts created via `toast.show`. */
export function Toaster(props: { class?: string }) {
  const dir = useOverlayDir();
  // Timers pause while the pointer is over the list, focus is in it, or the window is in the background.
  const [paused, setPaused] = createSignal(false);
  const pause = () => setPaused(true), resume = () => setPaused(false);
  let ol!: HTMLOListElement;
  createEffect(() => true, () => {
    const onKey = (e: KeyboardEvent) => { if (e.altKey && e.code === "KeyT") ol.focus({ preventScroll: true }); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("blur", pause);
    window.addEventListener("focus", resume);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", pause);
      window.removeEventListener("focus", resume);
    };
  });

  const Item = (e: Entry) => {
    const p = e.p, id = `ds-toast-${createUniqueId()}`, close = () => dismiss(e.id);
    let el!: HTMLLIElement;
    // 0 and a negative delay dismiss at once; NaN reads as the default, so no delay ever reaches the timer raw.
    const left0 = Number.isNaN(p.duration) ? 5000 : Math.max(0, p.duration ?? 5000);
    let left = left0;
    let from: { x: number; y: number } | null = null, dx: number | null = null;
    e.views++;
    onCleanup(() => { if (!--e.views && !e.open()) remove(e.id); });
    createEffect(() => e.open() && !paused(), (run) => {
      if (!run || !isFinite(left)) return;
      const start = Date.now(), timer = setTimeout(close, left);
      return () => { clearTimeout(timer); left -= Date.now() - start; };
    });
    createEffect(e.open, (open) => { if (!open) return afterExitAnimation(el, () => remove(e.id)); });

    // Swipe in the reading direction (right, left in rtl) to dismiss.
    const onPointerMove = (ev: PointerEvent) => {
      if (!from) return;
      const s = dir() === "rtl" ? -1 : 1, rawX = ev.clientX - from.x, x = s * Math.max(0, s * rawX);
      const buffer = ev.pointerType === "touch" ? 10 : 2;
      if (dx !== null) {
        dx = x;
        el.dataset.swipe = "move";
        el.style.setProperty("--ds-toast-swipe-move-x", `${x}px`);
      } else if (Math.abs(x) > buffer) {
        dx = x;
        el.dataset.swipe = "start";
        (ev.target as Element).setPointerCapture?.(ev.pointerId);
      } else if (Math.abs(rawX) > buffer || Math.abs(ev.clientY - from.y) > buffer) from = null;
    };
    const onPointerCancel = () => {
      from = dx = null;
      el.style.removeProperty("--ds-toast-swipe-move-x");
      delete el.dataset.swipe;
    };
    const onPointerUp = (ev: PointerEvent) => {
      const t = ev.target as Element, x = dx;
      if (t.hasPointerCapture?.(ev.pointerId)) t.releasePointerCapture(ev.pointerId);
      from = dx = null;
      if (x === null) return;
      el.style.removeProperty("--ds-toast-swipe-move-x");
      if (Math.abs(x) > SWIPE_THRESHOLD) {
        el.dataset.swipe = "end";
        el.style.setProperty("--ds-toast-swipe-end-x", `${x}px`);
        close();
      } else el.dataset.swipe = "cancel";
      // The click that ends a swipe started on a button (Undo) does not press it.
      const stop = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
      el.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => el.removeEventListener("click", stop, true));
    };

    return (
      <li
        ref={el}
        role="status"
        tabindex={0}
        aria-live="assertive"
        aria-atomic="true"
        aria-labelledby={p.title ? `${id}-title` : undefined}
        aria-describedby={p.description ? `${id}-description` : undefined}
        class={["ds-toast", `ds-toast--${typeOf(p.type)}`]}
        data-opened={e.open() ? "" : undefined}
        data-closed={e.open() ? undefined : ""}
        onKeyDown={(ev) => { if (ev.key === "Escape") close(); }}
        onPointerDown={(ev) => { if (ev.button === 0) from = { x: ev.clientX, y: ev.clientY }; }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div class="ds-toast__body">
          {p.title && <div id={`${id}-title`} class="ds-toast__title">{p.title}</div>}
          {p.description && <div id={`${id}-description`} class="ds-toast__description">{p.description}</div>}
        </div>
        {p.action && (
          <Button variant="secondary" size="sm" class="ds-toast__action" onClick={() => { p.onAction?.(); close(); }}>
            {p.action}
          </Button>
        )}
        <button type="button" class="ds-toast__close" aria-label="Dismiss" onClick={close}><Icon name="x" fallback={x} size="xs" /></button>
      </li>
    );
  };

  return (
    <div
      role="region"
      tabindex={-1}
      aria-label="Notifications (alt+T)"
      // Above any dialog: layer.ts keeps it visible to screen readers and does not count presses on it as outside.
      data-top-layer=""
      dir={dir()}
      class={["ds-toast-region", props.class]}
      style={{ "pointer-events": list().length ? "auto" : "none" }}
    >
      <ol
        ref={ol}
        tabindex={-1}
        class="ds-toast-list"
        onPointerMove={pause}
        onPointerLeave={() => { if (!ol.contains(document.activeElement)) resume(); }}
        onFocusIn={pause}
        onFocusOut={(e) => { if (!ol.contains(e.relatedTarget as Node | null)) resume(); }}
      >
        <For each={list().slice(0, LIMIT)}>{Item}</For>
      </ol>
    </div>
  );
}

const toProps = (o: ToastProps | string): ToastProps => (typeof o === "string" ? { title: o } : o);

function show(options: ToastProps | string): number {
  const [open, setOpen] = createSignal(true, { ownedWrite: true });
  const e: Entry = { id: nextId++, p: toProps(options), open, setOpen, views: 0 };
  commit([...entries, e]);
  return e.id;
}

const typed = (type: ToastType) => (o: ToastProps | string) => show({ ...toProps(o), type });

/** Imperative helper: `toast.show("Saved")`, `toast.success(...)`, `toast.dismiss(id)`. */
export const toast = {
  show,
  success: typed("success"),
  error: typed("error"),
  info: typed("info"),
  warning: typed("warning"),
  dismiss,
  clear: () => commit([]),
};
