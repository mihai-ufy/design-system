import { actions, always, eventually, extract, registerCustomAction, type Tree } from "@antithesishq/bombadil";
import type { ActionTemplate, State } from "@antithesishq/bombadil/browser";
import { defaultActions as base } from "@antithesishq/bombadil/browser/defaults";
import { focusSettles, noDuplicateIds, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/foundations/layering");
export const no_duplicate_ids = noDuplicateIds();

// The Layering page (#/foundations/layering) nests every kind of layer: a Modal (tooltips, a Select, a Popover, a Menu
// whose items open an AlertDialog and a second Modal, an AlertDialog in its actions) opens a Drawer (Selects, tooltips,
// AlertDialogs, a third-level Modal). Layers stack in the order they open; this spec checks that the newest one is the
// one you see, press, type into and dismiss, and that closing it hands everything back to the one under it.

const ROUTE = "#/foundations/layering";

// In-page bookkeeping, installed once. Every open layer gets a sequence number when it opens (a MutationObserver sees
// it appear, or lose data-closed), so "newest" is well defined; then:
// - esc: what one Escape closed, when it was not exactly the newest open layer;
// - press: a press while a modal dialog is open that landed under it (on an older layer: the page or a dialog below),
//   or one that landed in a dialog animating out;
// - outside: a press outside every layer that closed something other than the newest dialog, list or menu;
// - lost: a dialog closed and focus went nowhere: still on <body> (or in the closed dialog), with nothing focused since,
//   at the next key or press or 700ms later. Focus that went back and then moved on (Tab, a resize that hides where it
//   went) is not the dialog's doing.
// Each message ends with the last few things the page saw (keys, presses, layers opening and closing, at which child
// of <body>), since a failing run rarely replays the same way.
const since = extract((s: State) => {
  const w = s.window as any, d = s.document;
  if (!w.__lyr) {
    // Layer roots (not the listbox inside the docs' Search dialog, which outlives the dialog's data-closed).
    const SEL = ".ds-modal, .ds-drawer, .ds-alert-dialog, .ds-cmd, .ds-popover, .ds-select__content, .ds-menu, .ds-tooltip";
    const MODAL = ".ds-modal, .ds-drawer, .ds-alert-dialog, .ds-cmd";
    const lyr = w.__lyr = { esc: [] as string[], press: [] as string[], outside: [] as string[], lost: [] as string[], seq: new Map<Element, number>(), n: 0, focused: 0, log: [] as string[] };
    const note = (m: string) => { lyr.log.push(m); if (lyr.log.length > 14) lyr.log.shift(); };
    const recent = () => ` | recent: ${lyr.log.join(", ")}`;
    w.__lyrNote = note;
    const isOpen = (e: Element) => e.isConnected && !e.hasAttribute("data-closed");
    const name = (e: Element) => `${e.getAttribute("role") ?? e.className} "${((e.querySelector("h2")?.textContent ?? e.getAttribute("aria-label") ?? e.textContent) || "").trim().slice(0, 30)}"`;
    w.__lyrOpen = () => [...lyr.seq].filter(([e]) => isOpen(e)).sort((a, b) => a[1] - b[1]).map(([e]) => e);
    // The child of <body> holding `e`. A dialog's overlay and panel are portaled as two children (overlay first).
    const portalOf = (e: Element) => { let n = e; while (n.parentElement && n.parentElement !== d.body) n = n.parentElement; return n; };
    const startOf = (layer: Element) => { const p = portalOf(layer), o = p.previousElementSibling; return o?.matches(".ds-modal__overlay") ? o : p; };
    // `t` is in `layer`'s portal (with its overlay) or a later one: what a modal layer lets you reach.
    w.__lyrIn = (layer: Element, t: Node) => { const p = startOf(layer); return p === t || !!(p.compareDocumentPosition(t) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY)); };
    const slot = (e: Node) => [...d.body.children].indexOf(portalOf(e as Element));
    const desc = (e: Element | null) => (e ? `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]}${e.textContent?.trim() ? `"${e.textContent.trim().slice(0, 12)}"` : ""}@${slot(e)}` : "none");
    // Dialogs that closed with focus still to go somewhere: confirmed lost if nothing took focus since by the next key
    // or press (before it acts) or 700ms later.
    const pending = new Set<{ e: Element; focused: number }>();
    const confirm = (p: { e: Element; focused: number }) => {
      if (!pending.delete(p)) return;
      if (p.focused === lyr.focused && w.location.hash === ROUTE && d.activeElement === d.body) lyr.lost.push(`${name(p.e)} closed and focus went to <body>${recent()}`);
    };
    d.addEventListener("focusin", () => { lyr.focused++; }, true);
    for (const type of ["keydown", "pointerdown"]) w.addEventListener(type, () => [...pending].forEach(confirm), true);
    const scan = () => {
      const open = new Set([...d.querySelectorAll(SEL)].filter(isOpen));
      for (const [e] of lyr.seq) if (!open.has(e)) {
        lyr.seq.delete(e);
        note(`-${name(e)}`);
        if (!e.matches(MODAL) || w.location.hash !== ROUTE) continue;
        // Focus already went back somewhere.
        if (d.activeElement !== d.body && !e.contains(d.activeElement)) continue;
        const p = { e, focused: lyr.focused };
        pending.add(p);
        setTimeout(() => confirm(p), 700);
      }
      for (const e of open) if (!lyr.seq.has(e)) { lyr.seq.set(e, ++lyr.n); note(`+${name(e)}@${slot(e)}`); }
    };
    new w.MutationObserver(scan).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-closed", "data-expanded"] });
    scan();
    const topModal = () => w.__lyrOpen().filter((e: Element) => e.matches(MODAL)).at(-1) as Element | undefined;
    // Who took an Escape: tooltips and cards listen on the document (capture), layers on the window (bubble).
    const prevent = w.KeyboardEvent.prototype.preventDefault;
    w.KeyboardEvent.prototype.preventDefault = function (this: KeyboardEvent) {
      if (this.key === "Escape") (this as any).__by ??= `${this.currentTarget === w ? "window" : this.currentTarget === d ? "document" : (this.currentTarget as Element)?.className} (${["", "capture", "target", "bubble"][this.eventPhase]})`;
      return prevent.call(this);
    };
    // Escape: the newest open layer closes, and only it. (Capture on window: before any layer sees the key.)
    w.addEventListener("keydown", (e: KeyboardEvent) => {
      note(`${e.key === " " ? "Space" : e.key} on ${desc(d.activeElement)}`);
      if (e.key !== "Escape") return;
      const before: Element[] = w.__lyrOpen();
      if (!before.length) return;
      setTimeout(() => {
        // A tooltip that gave way to another one (focus went back to a trigger with a tooltip) was not closed by the key.
        const replaced = [...d.querySelectorAll(".ds-tooltip")].some((t) => isOpen(t) && !before.includes(t));
        const closed = before.filter((x) => !isOpen(x) && !(replaced && x.matches(".ds-tooltip")));
        const newest = before.at(-1)!;
        const a = d.activeElement;
        if (closed.length !== 1 || closed[0] !== newest)
          lyr.esc.push(`open: ${before.map(name).join(" < ")}; closed: ${closed.map(name).join(", ") || "nothing"}; ` +
            `focus: ${a?.tagName.toLowerCase()}.${a?.className}; handled by: ${(e as any).__by ?? "no one"}; tooltips: ${[...d.querySelectorAll(".ds-tooltip")].map((t) => `${t.textContent}${t.hasAttribute("data-closed") ? " (closed)" : ""}`).join(", ") || "none"}${recent()}`);
      }); // the next task: after this key's updates, before Bombadil's next key (20-50ms later)
    }, true);
    w.addEventListener("pointerdown", (e: PointerEvent) => {
      const t = e.target as Element;
      note(`press ${desc(t)}`);
      const m = topModal();
      // Which dialog the pressed element belongs to (an overlay: the dialog in its portal), and where its portal is.
      const owner = (e: Element) => { const p = portalOf(e), n = p.nextElementSibling; return e.closest(SEL) ?? p.querySelector(SEL) ?? (p.matches(".ds-modal__overlay") && n ? (n.matches(SEL) ? n : n.querySelector(SEL)) : null); };
      // A dialog animating out takes no presses: a click meant for what is under it must not act inside it.
      const going = t.closest?.(".ds-modal__overlay[data-closed], [data-closed]:is(.ds-modal, .ds-drawer, .ds-alert-dialog, .ds-cmd, .ds-popover, .ds-tooltip)");
      if (going) lyr.press.push(`pressed ${desc(t)} in a closing ${going.className.split(" ")[0]}${recent()}`);
      if (m && !w.__lyrIn(m, t)) {
        const o = owner(t);
        lyr.press.push(`pressed ${t.tagName.toLowerCase()}.${t.className}${o ? ` of ${name(o)}${o.hasAttribute("data-closed") ? " (closing)" : ""}` : ""} at portal ${slot(t)}, under ${name(m)} at portal ${slot(m)}; open: ${w.__lyrOpen().map((x: Element) => `${name(x)}@${slot(x)}`).join(" < ")}${recent()}`);
      }
      const before: Element[] = w.__lyrOpen().filter((x: Element) => !x.matches(".ds-tooltip"));
      if (!before.length || before.some((x) => x.contains(t))) return;
      // A press outside every layer: at most the newest (non-tooltip) layer closes.
      setTimeout(() => {
        const closed = before.filter((x) => !isOpen(x));
        if (closed.some((x) => x !== before.at(-1)))
          lyr.outside.push(`press on ${desc(t)} with ${before.map((x) => `${name(x)}@${slot(x)}`).join(" < ")} open closed ${closed.map(name).join(", ")}${recent()}`);
      }); // layers close on pointerdown: check before the next press
    }, true);
  }
  const out = { esc: w.__lyr.esc as string[], press: w.__lyr.press as string[], outside: w.__lyr.outside as string[], lost: w.__lyr.lost as string[] };
  w.__lyr.esc = []; w.__lyr.press = []; w.__lyr.outside = []; w.__lyr.lost = [];
  return out;
});

const page = extract((s: State) => {
  const w = s.window as any, d = s.document;
  if (w.location.hash !== ROUTE || !w.__lyrOpen) return null;
  const open: Element[] = w.__lyrOpen();
  const isModal = (e: Element) => e.matches(".ds-modal, .ds-drawer, .ds-alert-dialog, .ds-cmd");
  const modals = open.filter(isModal);
  const top = modals.at(-1);
  const name = (e: Element) => `${e.getAttribute("role") ?? e.className} "${((e.querySelector("h2")?.textContent ?? e.textContent) || "").trim().slice(0, 30)}"`;
  /** What a press at the middle of `e` would land on (null when that is off screen). */
  const hit = (e: Element) => {
    const r = e.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!r.width || !r.height || x < 0 || y < 0 || x >= w.innerWidth || y >= w.innerHeight) return null;
    return d.elementFromPoint(x, y);
  };
  const newest = open.at(-1);
  const newestHit = newest ? hit(newest) : null;
  const tips = open.filter((e) => e.getAttribute("role") === "tooltip").map((t) => {
    const trigger = d.querySelector(`.ds-tooltip-trigger[aria-describedby~="${t.id}"]`);
    const a = trigger?.getBoundingClientRect(), b = t.getBoundingClientRect();
    // The gap between tooltip and trigger, on the axis they are apart (the tooltip sits 6px off one side).
    const gap = a ? Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom) : NaN;
    return { text: (t.textContent ?? "").trim(), gap };
  });
  return {
    open: open.map(name),
    modal: modals.length,
    // the newest layer is what you see at its middle
    newestShown: !newest || newestHit === null || newest.contains(newestHit),
    // everything open under the top modal dialog, outside its layer, is covered by its overlay
    olderUncovered: top ? open.filter((e) => e !== top && !w.__lyrIn(top, e)).filter((e) => { const h = hit(e); return !!h && e.contains(h); }).map(name) : [],
    // only modal dialogs stay open under a modal dialog: a tooltip, list, menu or popover under it is out of reach
    strandedUnderModal: top ? open.filter((e) => !w.__lyrIn(top, e) && !isModal(e)).map(name) : [],
    topExposed: !top || !top.closest("[aria-hidden=true]"),
    belowHidden: !top || modals.filter((m) => m !== top && !w.__lyrIn(top, m)).every((m) => !!m.closest("[aria-hidden=true]")),
    focusInTop: !top || w.__lyrIn(top, d.activeElement),
    tips,
    // left behind by a closed modal: scroll lock or the app hidden from screen readers
    leftover: !d.querySelector(".ds-modal__overlay") && (d.documentElement.style.overflow === "hidden" || !!d.querySelector("#root[aria-hidden=true]")),
    locked: d.documentElement.style.overflow === "hidden",
  };
});

/** Holds within a second of any change (animations, focus moving after a paint). */
const settles = (p: () => boolean) => always(eventually(p).within(1, "seconds"));

export const escape_closes_the_newest_layer_only = always(() => since.current.esc.length === 0);
export const presses_land_in_the_top_modal = always(() => since.current.press.length === 0);
export const outside_press_closes_the_newest_layer_only = always(() => since.current.outside.length === 0);
export const closing_gives_focus_back = always(() => since.current.lost.length === 0);
export const newest_layer_is_on_top = settles(() => !page.current || page.current.newestShown);
export const older_layers_covered_by_the_top_modal = settles(() => !page.current || page.current.olderUncovered.length === 0);
export const nothing_stranded_under_the_top_modal = settles(() => !page.current || page.current.strandedUnderModal.length === 0);
export const top_modal_exposed_rest_hidden = always(() => !page.current || (page.current.topExposed && page.current.belowHidden));
export const focus_stays_in_the_top_modal = focusSettles(() => !page.current || page.current.focusInTop);
export const page_locked_while_modal_open = always(() => !page.current || page.current.modal === 0 || page.current.locked);
export const no_leftover_lock = settles(() => !page.current || !page.current.leftover);
export const at_most_one_tooltip = always(() => !page.current || page.current.tips.length <= 1);
export const tooltip_next_to_its_trigger = settles(() => !page.current || page.current.tips.every((t) => t.gap >= 0 && t.gap <= 10));

// Actions: the default clicks, typing and scrolling, kept on the demo and its layers (not the docs header, sidebar
// and code blocks, nor Back/Forward), plus what a keyboard and a mouse do around layers: Escape, Tab, Enter, Space
// and arrows anywhere (Bombadil only presses keys in text fields), presses near the window's edges (on a modal's or
// drawer's overlay when one is open), window sizes down to a phone (where a drawer is the full width), and resting the pointer on a tooltip trigger or moving it off (Bombadil has no
// hover). The hover is synthetic pointer events at the middle of the trigger, sent to whatever is on top there, so a
// covered trigger is not hovered.
const home = registerCustomAction("layeringPage", async () => {
  (globalThis as any).location.hash = ROUTE;
}) as () => ActionTemplate;
const hover = registerCustomAction("layeringHover", async (n: number) => {
  const d = (globalThis as any).document as Document;
  const ts = [...d.querySelectorAll(".ds-tooltip-trigger")].filter((t) => t.getBoundingClientRect().width > 0);
  const t = ts[n % Math.max(1, ts.length)];
  const r = t?.getBoundingClientRect();
  const at = (x: number, y: number) => {
    const el = d.elementFromPoint(x, y) ?? d.body;
    const init = { bubbles: true, composed: true, clientX: x, clientY: y, pointerType: "mouse", pointerId: 1, isPrimary: true };
    const prev = (globalThis as any).__lyrHover as Element | undefined;
    const path = (e: Element | null | undefined) => { const out: Element[] = []; for (let n = e; n; n = n.parentElement) out.push(n); return out; };
    const left = path(prev).filter((e) => !e.contains(el)), entered = path(el).filter((e) => !prev || !e.contains(prev));
    if (prev?.isConnected) prev.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: el }));
    for (const e of left) e.dispatchEvent(new PointerEvent("pointerleave", { ...init, bubbles: false, relatedTarget: el }));
    el.dispatchEvent(new PointerEvent("pointerover", { ...init, relatedTarget: prev ?? null }));
    for (const e of entered.reverse()) e.dispatchEvent(new PointerEvent("pointerenter", { ...init, bubbles: false, relatedTarget: prev ?? null }));
    el.dispatchEvent(new PointerEvent("pointermove", init));
    (globalThis as any).__lyrHover = el;
    (globalThis as any).__lyrNote?.(`hover ${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
  };
  if (n < 0 || !r) at(2, (globalThis as any).innerHeight - 2);
  else at(r.left + r.width / 2, r.top + r.height / 2);
}) as (n: number) => ActionTemplate;

const nonBlank = (v: string | null | undefined) => (v && v.trim() ? v : null);
/** Bombadil's fingerprint of `el` (its getFingerprint, which the "/browser" entry cannot load in 0.8.0). */
function fingerprint(el: Element) {
  const at = (n: string) => nonBlank(el.getAttribute(n));
  const by = at("aria-labelledby");
  const text = nonBlank(el.textContent?.trim());
  const fp = {
    tag: el.tagName.toLowerCase(), testId: at("data-testid"), id: at("id"), role: at("role"),
    accessibleName: at("aria-label") ?? (by ? nonBlank(el.ownerDocument.getElementById(by)?.textContent?.trim()) : null) ?? at("title"),
    href: at("href"), nameAttr: at("name"), placeholder: at("placeholder"), inputType: at("type"),
    textContent: text && text.length <= 200 ? text : null, structuralPath: null as string | null,
  };
  if (Object.entries(fp).every(([k, v]) => k === "tag" || v === null)) {
    const parts: string[] = [];
    for (let c: Element | null = el; c?.parentElement; c = c.parentElement) {
      const same = [...c.parentElement.children].filter((x) => x.tagName === c!.tagName);
      parts.unshift(`${c.tagName.toLowerCase()}${same.length > 1 ? `[${same.indexOf(c)}]` : ""}`);
    }
    fp.structuralPath = parts.join(" > ") || fp.tag;
  }
  return fp;
}

const view = extract((s: State) => {
  const d = s.document, w = s.window;
  const demo = d.querySelector(".doc-example__preview")?.getBoundingClientRect();
  // Near each edge of the window: the overlay when a modal or drawer is open (a drawer covers one edge).
  const edges = [[8, w.innerHeight / 2], [w.innerWidth - 8, w.innerHeight / 2], [w.innerWidth / 2, w.innerHeight - 8], [w.innerWidth / 2, 64]]
    .map(([x, y]) => ({ point: { x, y }, el: d.elementFromPoint(x, y) }))
    .filter((p) => p.el?.matches(".ds-modal__overlay"))
    .map((p) => ({ point: p.point, fingerprint: fingerprint(p.el!) }));
  return {
    onPage: w.location.hash === ROUTE,
    demo: demo ? { top: demo.top, bottom: demo.bottom, left: demo.left, right: demo.right } : null,
    layered: !!d.querySelector(".ds-modal__overlay:not([data-closed]), .ds-select__content, .ds-menu, .ds-popover:not([data-closed])"),
    edges,
    triggers: d.querySelectorAll(".ds-tooltip-trigger").length,
  };
});
/** A default action that stays on the demo: a click in the demo or, with a layer open, anywhere; never a link. */
const onDemo = (a: ActionTemplate) => {
  if (typeof a === "string") return a !== "Back" && a !== "Forward";
  if (!("Click" in a)) return true;
  const { fingerprint: f, point } = a.Click;
  const v = view.current, x = point.x as number, y = point.y as number;
  return f.tag !== "a" && (v.layered || (!!v.demo && x >= v.demo.left && x <= v.demo.right && y >= v.demo.top && y <= v.demo.bottom));
};
export const defaultActions = base.filter(onDemo);
const keys = [27, 9, 13, 32, 40].map((code): ActionTemplate => ({ PressKey: { code } }));
const pick = (weight: number, as: ActionTemplate[]): [number, Tree<ActionTemplate>] => [weight, { branches: as.map((value) => [1, { value }]) }];
export const layering_actions = actions(() => {
  const v = view.current;
  if (!v.onPage) return [home()];
  const hovers = Array.from({ length: v.triggers }, (_, i) => hover(i));
  const viewports = [1280, 1024, 600, 390].map((width): ActionTemplate => ({ SetViewport: { width, height: 768 } }));
  const branches = [pick(3, keys), pick(2, [...hovers, hover(-1)]), pick(1, viewports)];
  if (v.edges.length) branches.push(pick(1, v.edges.map((e): ActionTemplate => ({ Click: e }))));
  return { branches };
});
