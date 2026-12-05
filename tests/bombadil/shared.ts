import { actions, always, eventually, extract, registerCustomAction, type Tree } from "@antithesishq/bombadil";
import type { ActionTemplate, State } from "@antithesishq/bombadil/browser";
import { defaultActions as base } from "@antithesishq/bombadil/browser/defaults";

// Properties shared by the page specs. (always/eventually/extract come from the root entry: the "/browser"
// entry fails at load in 0.8.0.)

/**
 * Properties every docs page must hold while Bombadil explores it.
 * `route` is the hash path without "#", e.g. "/components/button".
 */
export function pageProperties(route: string) {
  const onPage = extract((s: State) => s.window.location.hash === `#${route}`);
  const rootText = extract((s: State) => (s.document.getElementById("root")?.textContent ?? "").trim());
  return {
    // Interacting with a demo must never blank the app.
    page_never_blank: always(() => !onPage.current || rootText.current.length > 0),
  };
}

/** No two elements on the page share an id (labels and aria-* references would resolve to the wrong one). */
export function noDuplicateIds() {
  const dupes = extract((s: State) => {
    const ids = [...s.document.querySelectorAll("[id]")].map((e) => e.id);
    return ids.length - new Set(ids).size;
  });
  return always(() => dupes.current === 0);
}

/**
 * `focused` holds within a second, every time. Dialogs move focus in after the first paint (menus on a deferred timer)
 * and back to the trigger while the content is still animating out, so focus gets a moment to settle; a dialog that
 * never gets (or loses) focus still fails after 1s.
 */
export const focusSettles = (focused: () => boolean) => always(eventually(focused).within(1, "seconds"));

/**
 * Focus is never dropped by the page: when the control that had focus is removed, disabled or hidden (a Remove button
 * that removes its own row, a Previous button that disables itself on the first step), focus must go somewhere useful
 * before the user's next press or key, and within 700ms. A press elsewhere, which moves focus on purpose, and route
 * changes are not drops. The violation names the control that lost focus and the last few presses and keys.
 */
export function focusNotDropped() {
  const drops = extract((s: State) => {
    const w = s.window as any, d = s.document;
    if (!w.__dsFocus) {
      const f = w.__dsFocus = { last: null as Element | null, lost: null as null | { what: string; at: number }, drops: [] as string[], log: [] as string[] };
      const note = (m: string) => { f.log.push(m); if (f.log.length > 8) f.log.shift(); };
      const label = (e: Element) => (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 24);
      const desc = (e: Element | null) => (e ? `${e.tagName.toLowerCase()}.${String(e.getAttribute("class") ?? "").split(" ")[0]}${label(e) ? ` "${label(e)}"` : ""}` : "none");
      const gone = (e: Element) => !e.isConnected || !!(e as HTMLButtonElement).disabled || !!e.closest("[inert]") || !e.checkVisibility();
      // Where focus is, as far as a keyboard user can tell: nowhere when it is on <body> or on a control that went away.
      const nowhere = () => { const a = d.activeElement; return !a || a === d.body || gone(a); };
      /** The control that had focus went away and focus with it: a drop, unless focus lands somewhere in time. */
      const check = () => {
        if (f.lost || !f.last || !gone(f.last) || !nowhere()) return;
        f.lost = { what: `${desc(f.last)} was ${!f.last.isConnected ? "removed" : (f.last as HTMLButtonElement).disabled ? "disabled" : "hidden"}`, at: Date.now() };
        f.last = null;
      };
      const confirm = (why: string) => {
        check();
        if (f.lost && nowhere()) f.drops.push(`focus was lost when ${f.lost.what} (still lost ${why}) | recent: ${f.log.join(", ")}`);
        f.lost = null;
      };
      d.addEventListener("focusin", (e: FocusEvent) => { f.last = e.target as Element; f.lost = null; }, true);
      // A blur with the control still usable is the user's (or the page's own .blur()): not a drop.
      d.addEventListener("focusout", (e: FocusEvent) => {
        const t = e.target as Element;
        if (!e.relatedTarget && !gone(t)) f.last = null;
      }, true);
      w.addEventListener("pointerdown", (e: PointerEvent) => { confirm("at the next press"); f.last = null; note(`press ${desc(e.target as Element)}`); }, true);
      w.addEventListener("keydown", (e: KeyboardEvent) => { confirm("at the next key"); note(`${e.key === " " ? "Space" : e.key} on ${desc(d.activeElement)}`); }, true);
      // A new route, or a window size that hides the control (the docs header's phone layout): not the page's doing.
      for (const type of ["hashchange", "resize"]) w.addEventListener(type, () => { f.last = null; f.lost = null; });
      new w.MutationObserver(check).observe(d.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["disabled", "hidden", "inert", "class", "style", "data-state"] });
      w.setInterval(() => { check(); if (f.lost && Date.now() - f.lost.at >= 700) confirm("after 700ms"); }, 100);
    }
    const out = w.__dsFocus.drops as string[];
    w.__dsFocus.drops = [];
    return out;
  });
  return always(() => drops.current.length === 0);
}

/** The visible element, outside anything hidden from assistive technology. */
const exposed = (e: Element) => e.checkVisibility({ visibilityProperty: true }) && !e.closest("[aria-hidden=true], [inert]");

/**
 * aria-labelledby, aria-describedby, aria-controls, aria-activedescendant, aria-owns, aria-errormessage and label[for]
 * point at elements that exist (aria-controls of a collapsed control may name content that is not rendered).
 * Holds within a second, so content mounting a frame after its trigger is fine.
 */
export function idRefsResolve() {
  const broken = extract((s: State) => {
    const d = s.document, out: string[] = [];
    for (const e of d.querySelectorAll("[aria-labelledby], [aria-describedby], [aria-controls], [aria-activedescendant], [aria-owns], [aria-errormessage], label[for]")) {
      for (const a of ["aria-labelledby", "aria-describedby", "aria-controls", "aria-activedescendant", "aria-owns", "aria-errormessage", "for"]) {
        const v = e.getAttribute(a);
        if (v === null || (a === "for" && e.tagName !== "LABEL")) continue;
        if (a === "aria-controls" && e.getAttribute("aria-expanded") === "false") continue;
        for (const id of v.split(/\s+/).filter(Boolean)) if (!d.getElementById(id)) out.push(`${e.tagName.toLowerCase()}.${String(e.getAttribute("class") ?? "").split(" ")[0]} ${a}="${id}"`);
      }
    }
    return out.slice(0, 5);
  });
  return always(eventually(() => broken.current.length === 0).within(1, "seconds"));
}

/**
 * Every visible control has an accessible name: aria-labelledby, aria-label, a <label>, a title, or (buttons, links,
 * items) its text or a labelled image or icon inside it. A placeholder is not a name.
 */
export function controlsNamed() {
  const unnamed = extract((s: State) => {
    const d = s.document;
    const SEL = "button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=option], [role=slider], [role=combobox], [role=textbox], [role=link], [role=treeitem]";
    const text = (e: Element): string => {
      let t = "";
      for (const n of e.childNodes) {
        if (n.nodeType === 3) t += n.textContent;
        else if (n.nodeType === 1) {
          const c = n as Element;
          if (c.getAttribute("aria-hidden") === "true") continue;
          if (c.getAttribute("aria-label")) t += c.getAttribute("aria-label");
          else if (c.tagName === "IMG") t += c.getAttribute("alt") ?? "";
          else if (c.tagName.toLowerCase() === "svg") t += c.querySelector("title")?.textContent ?? "";
          else t += text(c);
        }
      }
      return t.trim();
    };
    const name = (e: Element) => {
      const by = e.getAttribute("aria-labelledby");
      if (by && by.split(/\s+/).some((id) => (d.getElementById(id)?.textContent ?? "").trim())) return true;
      if ((e.getAttribute("aria-label") ?? "").trim()) return true;
      const labels = (e as HTMLInputElement).labels;
      if (labels && [...labels].some((l) => text(l))) return true;
      if (e.matches("input[type=button], input[type=submit], input[type=reset]")) return true;
      if (e.matches("input, select, textarea, [role=textbox], [role=combobox], [role=slider]")) return !!(e.getAttribute("title") ?? "").trim();
      return !!text(e) || !!(e.getAttribute("title") ?? "").trim();
    };
    return [...d.querySelectorAll(SEL)].filter((e) => exposed(e) && !name(e))
      .map((e) => `${e.tagName.toLowerCase()}.${String(e.getAttribute("class") ?? "").split(" ")[0]} (${e.outerHTML.slice(0, 80)})`).slice(0, 5);
  });
  return always(eventually(() => unnamed.current.length === 0).within(1, "seconds"));
}

/** Keys a keyboard user presses anywhere (Bombadil itself only types into text fields): Tab, Enter, Space, Escape, arrows, Home/End, Backspace. */
export const KEYS = { tab: 9, enter: 13, escape: 27, space: 32, end: 35, home: 36, left: 37, up: 38, right: 39, down: 40, backspace: 8 } as const;

// Actions for the deeper page specs (exploreActions). Bombadil clicks, types into text fields and scrolls; a user also
// presses keys anywhere, rests the pointer on things, attaches files and works on a phone.

const home = registerCustomAction("dsHome", async (route: string) => { (globalThis as any).location.hash = route; }) as (route: string) => ActionTemplate;

/**
 * Rests the pointer on the n-th visible element matching `sel` (n < 0: moves it off, to the window's corner), with the
 * pointerout/leave/over/enter/move a mouse sends. The events go to whatever is on top at that point, so a covered
 * element is not hovered.
 */
const hover = registerCustomAction("dsHover", async (sel: string, n: number) => {
  const g = globalThis as any, d = g.document as Document;
  const els = [...d.querySelectorAll(sel)].filter((t) => t.getBoundingClientRect().width > 0);
  const r = els[n % Math.max(1, els.length)]?.getBoundingClientRect();
  const [x, y] = n < 0 || !r ? [2, g.innerHeight - 2] : [r.left + r.width / 2, r.top + r.height / 2];
  const el = d.elementFromPoint(x, y) ?? d.body;
  const init = { bubbles: true, composed: true, clientX: x, clientY: y, pointerType: "mouse", pointerId: 1, isPrimary: true };
  const prev = g.__dsHover as Element | undefined;
  const path = (e: Element | null | undefined) => { const out: Element[] = []; for (let c = e; c; c = c.parentElement) out.push(c); return out; };
  const left = path(prev).filter((e) => !e.contains(el)), entered = path(el).filter((e) => !prev || !e.contains(prev));
  if (prev?.isConnected) prev.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: el }));
  for (const e of left) e.dispatchEvent(new PointerEvent("pointerleave", { ...init, bubbles: false, relatedTarget: el }));
  el.dispatchEvent(new PointerEvent("pointerover", { ...init, relatedTarget: prev ?? null }));
  for (const e of entered.reverse()) e.dispatchEvent(new PointerEvent("pointerenter", { ...init, bubbles: false, relatedTarget: prev ?? null }));
  el.dispatchEvent(new PointerEvent("pointermove", init));
  g.__dsHover = el;
}) as (sel: string, n: number) => ActionTemplate;

/** 1-3 small files, as a picker, a drop or a paste delivers them. */
const FILES = ["notes.txt", "diagram.png", "report.pdf"];
const files = (n: number) => {
  const dt = new DataTransfer();
  for (const name of FILES.slice(0, 1 + (n % 3))) dt.items.add(new File(["x".repeat(300 * (n + 1))], name, { type: name.endsWith(".png") ? "image/png" : "" }));
  return dt;
};
/** `how`: "pick" sets the n-th file input's files (as the picker does), "drop" drops them on the n-th `sel`, "paste" pastes them into it. */
const attach = registerCustomAction("dsAttach", async (how: string, sel: string, n: number) => {
  const d = (globalThis as any).document as Document;
  const els = [...d.querySelectorAll(how === "pick" ? "input[type=file]" : sel)] as HTMLElement[];
  const el = els[n % Math.max(1, els.length)];
  if (!el) return;
  const dt = files(n);
  if (how === "pick") {
    (el as HTMLInputElement).files = dt.files;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (how === "drop") {
    for (const type of ["dragenter", "dragover", "drop"]) el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }));
  } else {
    el.focus();
    el.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: dt }));
  }
}) as (how: string, sel: string, n: number) => ActionTemplate;

/**
 * Types a paragraph (n * 12 words) into the focused text field, or else the first visible textarea, as the browser
 * does for typed text (Bombadil's own strings are short and rarely wrap).
 */
const paragraph = registerCustomAction("dsParagraph", async (n: number) => {
  const d = (globalThis as any).document as Document;
  const a = d.activeElement as HTMLElement | null;
  const field = a?.matches("textarea, input[type=text], input:not([type])") ? a
    : [...d.querySelectorAll<HTMLTextAreaElement>("textarea")].find((t) => t.getBoundingClientRect().width > 0 && !t.disabled);
  if (!field) return;
  field.focus();
  d.execCommand("insertText", false, "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor ".repeat(n).trim());
}) as (n: number) => ActionTemplate;

const pick = (weight: number, as: ActionTemplate[]): [number, Tree<ActionTemplate>] => [weight, { branches: as.map((value) => [1, { value }]) }];

const where = extract((s: State) => {
  const d = s.document, w = s.window;
  const rect = (e: Element) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
  return {
    hash: w.location.hash,
    demos: [...d.querySelectorAll(".doc-example__preview")].map(rect),
    // The docs' own chrome, which sits over the demos when the page scrolls.
    chrome: [...d.querySelectorAll(".docs-header, .docs-nav, .docs-menu, .docs-page__header, .doc-code")].filter((e) => e.checkVisibility()).map(rect),
    // A layer is open: a click anywhere is fair (an outside press).
    layered: !!d.querySelector('[role=dialog]:not([data-closed]), [role=alertdialog]:not([data-closed]), [role=menu], [role=listbox], .ds-popover:not([data-closed])'),
  };
});

export interface ExploreOptions {
  /** Elements to rest the pointer on (tooltip triggers, citations, ...). */
  hover?: string;
  /** Attach files: by the file inputs and by dropping and pasting on `drop`/`paste` (selectors). */
  files?: { drop?: string; paste?: string };
  /** Window widths to switch between (default: none). */
  widths?: number[];
  /** Weight of key presses against Bombadil's own actions (default 2). */
  keys?: number;
  /** Type paragraphs into text fields (long enough to wrap). */
  paragraphs?: boolean;
}

/**
 * Actions for exploring one docs page (`route`, e.g. "#/ai/prompt-input"): Bombadil's clicks, kept on the page's
 * demos (or anywhere while a dialog, menu or list is open) and never Back/Forward; typing and scrolling; key presses
 * anywhere (Tab, Enter, Space, Escape, arrows, Home/End, Backspace); and, per `o`, hovering, attaching files, typing
 * paragraphs and switching window widths. Off the page, the only action is to go back to it.
 */
export function exploreActions(route: string, o: ExploreOptions = {}) {
  const defaults = base.filter((a) => {
    if (typeof a === "string") return a !== "Back" && a !== "Forward";
    if (!("Click" in a) && !("DoubleClick" in a)) return true;
    const { fingerprint: f, point } = "Click" in a ? a.Click : a.DoubleClick;
    const v = where.current, x = point.x as number, y = point.y as number;
    const at = (r: { top: number; bottom: number; left: number; right: number }) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    return f.tag !== "a" && (v.layered || (v.demos.some(at) && !v.chrome.some(at)));
  });
  const keys = Object.values(KEYS).map((code): ActionTemplate => ({ PressKey: { code } }));
  const custom = actions(() => {
    if (where.current.hash !== route) return [home(route)];
    const branches = [pick(o.keys ?? 2, keys)];
    if (o.hover) branches.push(pick(1, [0, 1, 2, 3, 4, 5, 6, 7, -1].map((n) => hover(o.hover!, n))));
    if (o.files) {
      const as = [0, 1, 2].map((n) => attach("pick", "", n));
      if (o.files.drop) as.push(...[0, 1].map((n) => attach("drop", o.files!.drop!, n)));
      if (o.files.paste) as.push(...[0, 2].map((n) => attach("paste", o.files!.paste!, n)));
      branches.push(pick(1, as));
    }
    if (o.paragraphs) branches.push(pick(1, [1, 3, 8].map(paragraph)));
    if (o.widths?.length) branches.push(pick(1, o.widths.map((width): ActionTemplate => ({ SetViewport: { width, height: 800 } }))));
    return { branches };
  });
  return { defaultActions: defaults, page_actions: custom };
}

/**
 * Properties of floating layers (dialogs, drawers, popovers, menus, lists, tooltips) on any page, each holding within a
 * second (they animate in and out):
 * - an open layer is inside the window: not cut off at a side, and either fits the height or scrolls;
 * - an open tooltip sits next to its trigger (within 10px), and closes when its trigger is gone or hidden;
 * - Escape closes an open tooltip when nothing opened after it takes the key (WCAG 1.4.13: dismissible);
 * - with no dialog open, the page scrolls and is not hidden from screen readers (no leftover lock).
 */
export function layerProperties() {
  const layers = extract((s: State) => {
    const w = s.window as any, d = s.document;
    if (!w.__dsEsc) {
      w.__dsEsc = { missed: [] as string[] };
      // Escape with a tooltip open and no list, menu or dialog opened over it: the tooltip must close.
      w.addEventListener("keydown", (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        const tips = [...d.querySelectorAll('[role=tooltip]:not([data-closed])')];
        if (!tips.length) return;
        setTimeout(() => {
          for (const t of tips) if (t.isConnected && !t.hasAttribute("data-closed") && !d.querySelector('[role=dialog]:not([data-closed]), [role=alertdialog]:not([data-closed]), [role=menu], [role=listbox]'))
            w.__dsEsc.missed.push(`tooltip "${(t.textContent ?? "").trim().slice(0, 30)}" stayed open after Escape`);
        });
      }, true);
    }
    const missed = w.__dsEsc.missed as string[];
    w.__dsEsc.missed = [];
    const W = w.innerWidth, H = w.innerHeight;
    const SEL = '[role=dialog]:not([data-closed]), [role=alertdialog]:not([data-closed]), [role=tooltip]:not([data-closed]), [role=menu], [role=listbox]:not(.ds-select__native)';
    const out: string[] = [];
    for (const e of d.querySelectorAll<HTMLElement>(SEL)) {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || !e.checkVisibility()) continue;
      // An inline listbox or menu (a command palette's results, a static list on a docs page) is not a floating layer.
      if (!/fixed|absolute/.test(getComputedStyle(e).position) && !e.closest(".ds-modal, .ds-drawer, .ds-popover, .ds-alert-dialog")) continue;
      const scrolls = e.scrollHeight > e.clientHeight + 1 || [...e.querySelectorAll("*")].some((c) => c.scrollHeight > c.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(c).overflowY));
      const name = `${e.getAttribute("role")}.${String(e.getAttribute("class") ?? "").split(" ")[0]}`;
      if (r.left < -1 || r.right > W + 1) out.push(`${name} cut off at the ${r.left < -1 ? "left" : "right"} (${Math.round(r.left)}..${Math.round(r.right)} of ${W})`);
      if (r.top < -1 || (r.bottom > H + 1 && !scrolls)) out.push(`${name} cut off at the ${r.top < -1 ? "top" : "bottom"} (${Math.round(r.top)}..${Math.round(r.bottom)} of ${H})`);
    }
    const tips = [...d.querySelectorAll<HTMLElement>("[role=tooltip]:not([data-closed])")].map((t) => {
      const trigger = d.querySelector(`[aria-describedby~="${t.id}"]`);
      const a = trigger?.getBoundingClientRect(), b = t.getBoundingClientRect();
      const gap = a ? Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom) : NaN;
      return { text: (t.textContent ?? "").trim().slice(0, 30), triggerShown: !!trigger && trigger.checkVisibility(), gap };
    });
    const dialogs = d.querySelectorAll('[role=dialog]:not([data-closed]), [role=alertdialog]:not([data-closed]), .ds-modal__overlay').length;
    const leftover = dialogs === 0 && (d.documentElement.style.overflow === "hidden" || d.body.style.overflow === "hidden" || !!d.querySelector("#root[aria-hidden=true], #root[inert]"));
    return { out, tips, missed, leftover };
  });
  const settles = (p: () => boolean) => always(eventually(p).within(1, "seconds"));
  return {
    layers_inside_the_window: settles(() => layers.current.out.length === 0),
    tooltip_next_to_its_trigger: settles(() => layers.current.tips.every((t) => !t.triggerShown || (t.gap >= 0 && t.gap <= 10))),
    tooltip_closes_without_its_trigger: settles(() => layers.current.tips.every((t) => t.triggerShown)),
    escape_closes_tooltips: always(() => layers.current.missed.length === 0),
    no_leftover_lock: settles(() => !layers.current.leftover),
  };
}
