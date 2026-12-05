/**
 * In-house plumbing for overlays that sit above the page (dialogs, popovers, menus, Select's list):
 *
 * - `createLayer`: while open, Escape and (optionally) a press or focus outside dismiss the innermost layer only;
 * - `trapFocus`: Tab and Shift+Tab wrap inside the content;
 * - `hideOutside`: `aria-hidden` on everything else in `<body>`, so screen readers stay in a modal;
 * - `lockScroll`: the page behind a modal does not scroll.
 *
 * "Outside" leaves out the layers opened later (a Select or Menu inside a dialog), which are portaled after it:
 * any element after the layer's own portal in `<body>` counts as inside.
 *
 * Hover overlays (tooltips, cards) are not layers, but follow the stack: `layerMark` / `layerOpenedSince` let one leave
 * Escape to a layer opened after it, and `coveredByModal` / `onLayersChange` let it close when a modal covers it.
 */

interface Layer { el: HTMLElement; modal: boolean; n: number }

/** Open layers, innermost last. */
const stack: Layer[] = [];
/** How many layers have opened so far: each layer's `n`. */
let opened = 0;
const watchers = new Set<() => void>();
let notifying = false;
/** Tells the watchers, once per batch of opens and closes, after the effects that made them (no writes mid-effect). */
const changed = () => {
  if (notifying) return;
  notifying = true;
  queueMicrotask(() => { notifying = false; for (const fn of [...watchers]) fn(); });
};

/** A mark of the layers open now, for `layerOpenedSince`. */
export const layerMark = () => opened;

/** A layer opened after `mark` (from `layerMark`) is still open: it, not the caller, gets Escape. */
export const layerOpenedSince = (mark: number) => stack.some((l) => l.n > mark);

/** A modal layer is open and `node` is not in it (nor in a layer above it): it is under the overlay, out of reach. */
export function coveredByModal(node: Node): boolean {
  for (let i = stack.length - 1; i >= 0; i--) if (stack[i].modal) return !inLayer(stack[i].el, node);
  return false;
}

/** Calls `fn` (in a microtask) after layers open or close; returns the unsubscribe. */
export function onLayersChange(fn: () => void): () => void {
  watchers.add(fn);
  return () => { watchers.delete(fn); };
}

/** The child of `<body>` that holds `el` (its portal), or `el` itself when it is not in the document body. */
function portalOf(el: HTMLElement): Element {
  let node: Element = el;
  while (node.parentElement && node.parentElement !== el.ownerDocument.body) node = node.parentElement;
  return node;
}

/** `target` is in `el`'s portal or in a portal added after it (a nested layer). */
export function inLayer(el: HTMLElement, target: EventTarget | null): boolean {
  if (!(target instanceof Node)) return false;
  const portal = portalOf(el);
  return portal.contains(target) || !!(portal.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
}

export interface LayerOptions {
  /** Closes the layer; gets the Escape `keydown`, outside `pointerdown` or outside `focusin`. */
  onDismiss: (e: Event) => void;
  /** Elements whose presses are not outside (the trigger, which toggles the layer itself). */
  exclude?: () => (Element | undefined)[];
  /** Dismiss on a press outside the content (in its own portal, e.g. on a modal's overlay, counts). Default true. */
  outsidePress?: boolean;
  /** Dismiss when focus moves outside (non-modal layers). Default false. */
  outsideFocus?: boolean;
  /**
   * A modal layer (a dialog with an overlay): a press on its backdrop (see `backdrop`) does not move focus out of the
   * content, and hover overlays under it close (`coveredByModal`).
   */
  modal?: boolean;
  /** The overlay, when it is portaled as its own child of `<body>` (before the content's): pressing it is the backdrop too. */
  backdrop?: () => Element | undefined;
}

/**
 * Registers `content` as the innermost open layer; returns the function that removes it. Escape is handled on
 * `window` (after every element and document listener), so a control or another overlay that handled it first, with
 * `preventDefault()`, keeps it.
 */
export function createLayer(content: HTMLElement, o: LayerOptions): () => void {
  const layer: Layer = { el: content, modal: !!o.modal, n: ++opened };
  stack.push(layer);
  const top = () => stack[stack.length - 1] === layer;
  const outside = (target: EventTarget | null) => {
    if (!(target instanceof Node) || content.contains(target)) return false;
    if (o.exclude?.().some((el) => el?.contains(target)) || (target instanceof Element ? target : target.parentElement)?.closest(TOP)) return false;
    // In the layer's own portal but outside the content (a modal's overlay) is outside; a later portal is not.
    const portal = portalOf(content);
    return portal.contains(target) || !inLayer(content, target);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || !top()) return;
    e.preventDefault();
    o.onDismiss(e);
  };
  const onPress = (e: PointerEvent) => {
    if (o.outsidePress === false || !top() || !outside(e.target)) return;
    o.onDismiss(e);
  };
  const onFocus = (e: FocusEvent) => {
    if (o.outsideFocus && top() && outside(e.target)) o.onDismiss(e);
  };
  // A press on the backdrop (in the content's portal beside the panel, or on the overlay) leaves focus in the content.
  // Not on the page: a modal layer without an overlay (DatePicker's calendar) lets a press on another field focus it.
  const onMouseDown = (e: MouseEvent) => {
    const t = e.target;
    if (!o.modal || !top() || !(t instanceof Node) || content.contains(t)) return;
    if (portalOf(content).contains(t) || o.backdrop?.()?.contains(t)) e.preventDefault();
  };
  window.addEventListener("keydown", onKey);
  document.addEventListener("pointerdown", onPress, true);
  document.addEventListener("mousedown", onMouseDown, true);
  document.addEventListener("focusin", onFocus);
  changed();
  return () => {
    stack.splice(stack.indexOf(layer), 1);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("pointerdown", onPress, true);
    document.removeEventListener("mousedown", onMouseDown, true);
    document.removeEventListener("focusin", onFocus);
    changed();
  };
}

/** What Tab stops on. */
const TABBABLE = 'a[href]:not([tabindex="-1"]), button:not([tabindex="-1"]), input:not([tabindex="-1"]), textarea:not([tabindex="-1"]), select:not([tabindex="-1"]), details:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

/** Tab stops inside `root`, in tab order: positive `tabindex` first, then document order. */
export function tabbables(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)]
    .filter((el) => !(el as HTMLButtonElement).disabled && !(el instanceof HTMLInputElement && el.type === "hidden") && !el.closest("[hidden], [inert]"))
    .map((el, i) => ({ el, i }))
    .sort((a, b) => (a.el.tabIndex === b.el.tabIndex ? a.i - b.i : (a.el.tabIndex || Infinity) - (b.el.tabIndex || Infinity)))
    .map(({ el }) => el);
}

/** `keydown` in a modal's `content`: Tab past the last stop goes to the first, Shift+Tab before the first to the last. */
export function trapFocus(e: KeyboardEvent, content: HTMLElement) {
  // defaultPrevented: a modal layer nested inside this one has handled it.
  if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
  const items = tabbables(content);
  if (!items.length) { e.preventDefault(); return; }
  const active = content.ownerDocument.activeElement;
  if (e.shiftKey && (active === items[0] || active === content)) { e.preventDefault(); items[items.length - 1].focus(); }
  else if (!e.shiftKey && active === items[items.length - 1]) { e.preventDefault(); items[0].focus(); }
}

/** Parts that stay above every layer (the toasts): never hidden by a modal, and pressing them is not "outside". */
const TOP = "[data-top-layer]";

/** Elements hidden by `hideOutside`, with how many open layers hide each. */
const hidden = new Map<Element, number>();

/** Sets `aria-hidden` on every child of `<body>` except `keep`'s portal, live regions and later portals. Returns the undo. */
export function hideOutside(keep: HTMLElement): () => void {
  const portal = portalOf(keep);
  const els: Element[] = [];
  // An element holding a top layer (the app root with its Toaster) is not hidden whole: its other children are.
  const walk = (parent: Element) => {
    for (const el of parent.children) {
      if (el === portal || el.contains(portal) || inLayer(keep, el) || el.matches(`script, style, [aria-live], [data-live-announcer], ${TOP}`)) continue;
      if (el.querySelector(TOP)) walk(el);
      else if (hidden.has(el) || el.getAttribute("aria-hidden") !== "true") els.push(el);
    }
  };
  walk(keep.ownerDocument.body);
  for (const el of els) { hidden.set(el, (hidden.get(el) ?? 0) + 1); el.setAttribute("aria-hidden", "true"); }
  return () => {
    for (const el of els) {
      const n = hidden.get(el) ?? 0;
      if (n > 1) { hidden.set(el, n - 1); continue; }
      hidden.delete(el);
      el.removeAttribute("aria-hidden");
    }
  };
}

let locks = 0;
let restoreScroll: (() => void) | undefined;

/** Stops the page from scrolling (reference-counted across open modals). Returns the undo. */
export function lockScroll(): () => void {
  if (locks++ === 0) {
    const html = document.documentElement, body = document.body;
    const gap = html.clientWidth ? window.innerWidth - html.clientWidth : 0;
    const prev = { overflow: html.style.overflow, padding: body.style.paddingRight };
    html.style.overflow = "hidden";
    // Keep the page from shifting sideways when its scrollbar goes away.
    if (gap > 0) body.style.paddingRight = `calc(${getComputedStyle(body).paddingRight} + ${gap}px)`;
    restoreScroll = () => { html.style.overflow = prev.overflow; body.style.paddingRight = prev.padding; };
  }
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--locks === 0) { restoreScroll?.(); restoreScroll = undefined; }
  };
}
