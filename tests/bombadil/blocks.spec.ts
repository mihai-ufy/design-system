import { actions, always, eventually, extract, registerCustomAction, type Tree } from "@antithesishq/bombadil";
import type { ActionTemplate, State } from "@antithesishq/bombadil/browser";
import { defaultActions as base } from "@antithesishq/bombadil/browser/defaults";
import { noDuplicateIds, pageProperties } from "./shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/blocks");
export const no_duplicate_ids = noDuplicateIds();

// The Blocks gallery (#/blocks): category chips filter the list; every block has Preview/Code and
// Desktop/Tablet/Mobile toggles and a "Copy code" button, and mounts its live preview once it nears the screen.
// The blocks themselves are full pages (sidebars, dialogs, menus, forms) that the default actions poke at.

const ROUTE = "#/blocks";
const pressed = (root: Element | null | undefined) => [...(root?.querySelectorAll("button[aria-pressed=true]") ?? [])]
  .map((b) => (b.firstChild?.textContent ?? "").trim().toLowerCase());

// In-page bookkeeping, installed once:
// - copy: a click on a copy button (the block's own, or a CodeBlock's or Snippet's) that shows no "Copied" or
//   "Copy failed" 600ms later went unanswered;
// - pick: right after a category chip is clicked, the first block of the new list must be in view below the
//   sticky filter bar (picking a short category while deep in "All" must not leave the reader past the end);
// - shortcut: how many sidebars one Ctrl/Cmd+B toggled (each block is its own page; one key, one sidebar).
const since = extract((s: State) => {
  const w = s.window as any, d = s.document;
  if (!w.__blk) {
    const blk = w.__blk = { silent: [] as string[], lost: [] as string[], toggled: [] as number[] };
    const feedback = (b: Element) => /copied|failed/i.test(`${b.textContent} ${b.getAttribute("aria-label") ?? ""}`);
    d.addEventListener("click", (e) => {
      const b = (e.target as Element).closest?.("button");
      if (!b?.closest(".blocks")) return;
      if ((b.closest(".blocks__item-tools") || b.matches(".ds-snippet__copy")) && /^copy/i.test(b.textContent ?? "") && !feedback(b)) {
        const where = b.closest(".blocks__item")?.id ?? "?";
        setTimeout(() => { if (b.isConnected && !feedback(b)) blk.silent.push(`${where}: ${b.className}`); }, 600);
      }
      if (b.closest(".blocks__filters")) setTimeout(() => {
        const h = d.querySelector(".blocks__item h2");
        if (!h) return;
        const bar = Math.max(...[".blocks__bar", ".blocks__filters"].map((q) => d.querySelector(q)!.getBoundingClientRect().bottom));
        const r = h.getBoundingClientRect();
        if (r.top < bar - 1 || r.bottom > w.innerHeight) blk.lost.push(`${b.textContent}: first heading at ${Math.round(r.top)}, bar ends at ${Math.round(bar)}`);
      }, 0);
    }, true);
    // Snapshot before anyone handles the key, count once everyone has (Solid updates the DOM in a microtask).
    let before = new Map<Element, string | null>();
    const ctrlB = (e: KeyboardEvent) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b";
    w.addEventListener("keydown", (e: KeyboardEvent) => {
      if (ctrlB(e) && w.location.hash === ROUTE) before = new Map([...d.querySelectorAll(".ds-sidebar-provider")].map((p) => [p, p.getAttribute("data-state")]));
    }, true);
    w.addEventListener("keydown", (e: KeyboardEvent) => {
      if (ctrlB(e) && w.location.hash === ROUTE) queueMicrotask(() => blk.toggled.push([...before].filter(([p, st]) => p.isConnected && p.getAttribute("data-state") !== st).length));
    });
  }
  const out = { silent: w.__blk.silent as string[], lost: w.__blk.lost as string[], toggled: w.__blk.toggled as number[] };
  w.__blk.silent = []; w.__blk.lost = []; w.__blk.toggled = [];
  return out;
});

const page = extract((s: State) => {
  const d = s.document;
  if (s.window.location.hash !== ROUTE || !d.querySelector(".blocks")) return null;
  const chips = [...d.querySelectorAll(".blocks__filters .ds-toggle")].map((c) => ({
    name: (c.firstChild?.textContent ?? "").trim(),
    count: Number(c.querySelector(".blocks__chip-count")?.textContent),
    on: c.getAttribute("aria-pressed") === "true",
  }));
  const blocks = [...d.querySelectorAll(".blocks__item")].map((sec) => {
    const tools = sec.querySelector(".blocks__item-tools");
    const stage = sec.querySelector<HTMLElement>(".blocks__stage");
    const vp = sec.querySelector<HTMLElement>(".blocks__viewport");
    const r = stage?.getBoundingClientRect();
    return {
      id: sec.id,
      category: sec.querySelector(".blocks__item-title .ds-badge")?.textContent?.trim() ?? "",
      labelled: d.getElementById(sec.getAttribute("aria-labelledby") ?? "")?.tagName === "H2",
      view: pressed(tools?.querySelector("[aria-label=View]")),
      viewport: tools?.querySelector("[aria-label=Viewport]") ? pressed(tools.querySelector("[aria-label=Viewport]")) : null,
      stage: !!stage,
      code: !!sec.querySelector(".blocks__code"),
      dataVp: vp?.getAttribute("data-viewport") ?? null,
      // the width the preview should have: the toggle's width, capped by the stage
      wantWidth: stage && vp ? Math.min(stage.clientWidth, { desktop: Infinity, tablet: 768, mobile: 390 }[vp.getAttribute("data-viewport")!] ?? NaN) : 0,
      width: vp?.offsetWidth ?? 0,
      overflow: vp && vp.children.length ? vp.scrollWidth - vp.clientWidth : 0,
      mounted: !!vp?.children.length,
      onScreen: !!r && r.width > 0 && r.bottom > 0 && r.top < s.window.innerHeight,
    };
  });
  // an overlay in the page (open or animating out) vs. what modal ones leave behind: scroll lock, aria-hidden outside
  const modal = !!d.querySelector("[role=dialog], [role=alertdialog], [role=menu], [role=listbox]");
  const locked = d.documentElement.style.overflow === "hidden" || d.getElementById("root")?.getAttribute("aria-hidden") === "true";
  const sideways = d.documentElement.scrollWidth - d.documentElement.clientWidth;
  return { chips, blocks, modal, locked, sideways };
});

export const one_category_selected = always(() => !page.current || page.current.chips.filter((c) => c.on).length === 1);
export const list_matches_category = always(() => {
  const p = page.current;
  const chip = p?.chips.find((c) => c.on);
  return !p || !chip || (p.blocks.length === chip.count && p.blocks.every((b) => chip.name === "All" || b.category === chip.name));
});
export const blocks_labelled_by_title = always(() => !page.current || page.current.blocks.every((b) => b.labelled));
// Preview shows the stage and the Desktop/Tablet/Mobile toggle, Code shows the source: never both, never neither.
export const preview_or_code = always(() => !page.current || page.current.blocks.every((b) =>
  b.view.length === 1 && (b.view[0] === "preview"
    ? b.stage && !b.code && b.viewport?.length === 1 && b.dataVp === b.viewport[0]
    : b.code && !b.stage && b.viewport === null)));
// The preview takes the chosen width (after its width transition), or the stage's width when that is narrower.
export const preview_width_follows_toggle = always(eventually(() => !page.current || page.current.blocks.every((b) =>
  !b.stage || Math.abs(b.width - b.wantWidth) <= 1)).within(1, "seconds"));
// A block's content fits the preview width it is shown at (Mobile, Tablet, Desktop, or a phone-sized window).
export const block_fits_preview = always(eventually(() => !page.current || page.current.blocks.every((b) => b.overflow <= 1)).within(1, "seconds"));
// Nothing in a preview leaks out of it: the page itself never scrolls sideways, even on a phone.
export const page_never_scrolls_sideways = always(eventually(() => !page.current || page.current.sideways <= 0).within(1, "seconds"));
// Previews mount lazily, but one that is on screen gets its block.
export const visible_previews_mount = always(eventually(() => !page.current || page.current.blocks.every((b) => !b.onScreen || b.mounted)).within(2, "seconds"));
// Closing a block's dialog gives the page back: scrolling and the rest of the app for screen readers.
export const no_leftover_modal_lock = always(eventually(() => !page.current || page.current.modal || !page.current.locked).within(1, "seconds"));
export const copy_gives_feedback = always(() => since.current.silent.length === 0);
export const category_pick_shows_first_block = always(() => since.current.lost.length === 0);
export const shortcut_toggles_one_sidebar = always(() => since.current.toggled.every((n) => n <= 1));

// Actions: the defaults minus link clicks (the gallery's links point back at #/blocks or leave the site), plus
// moves a reader makes on this page: jump to a block, resize the window, press Ctrl+B, and a clipboard that
// refuses writes (an http page, a denied permission) so the "Copy failed" path runs too.
const home = registerCustomAction("blocksPage", async () => {
  (globalThis as any).location.hash = ROUTE;
}) as () => ActionTemplate;
const jump = registerCustomAction("blocksJump", async (n: number) => {
  const items = (globalThis as any).document.querySelectorAll(".blocks__item");
  items[n % Math.max(1, items.length)]?.scrollIntoView({ block: "start" });
}) as (n: number) => ActionTemplate;
const sidebarShortcut = registerCustomAction("blocksCtrlB", async () => {
  const d = (globalThis as any).document as Document;
  (d.activeElement ?? d.body).dispatchEvent(new KeyboardEvent("keydown", { key: "b", code: "KeyB", ctrlKey: true, bubbles: true, cancelable: true }));
}) as () => ActionTemplate;
const clipboard = registerCustomAction("blocksClipboard", async (deny: boolean) => {
  const c = (globalThis as any).navigator.clipboard;
  c.__write ??= c.writeText;
  c.writeText = deny ? () => Promise.reject(new DOMException("Write permission denied.", "NotAllowedError")) : c.__write;
}) as (deny: boolean) => ActionTemplate;

const onPage = extract((s: State) => s.window.location.hash === ROUTE);
const count = extract((s: State) => s.document.querySelectorAll(".blocks__item").length);
export const defaultActions = base.filter((a) => !(typeof a === "object" && "Click" in a && a.Click.fingerprint.tag === "a"));
const pick = (weight: number, as: ActionTemplate[]): [number, Tree<ActionTemplate>] => [weight, { branches: as.map((value) => [1, { value }]) }];
export const blocks_actions = actions(() => {
  if (!onPage.current) return [home()];
  const jumps = Array.from({ length: count.current }, (_, i) => jump(i));
  const viewports = [1280, 1024, 800, 600, 390].map((width): ActionTemplate => ({ SetViewport: { width, height: 768 } }));
  const branches = [pick(1, viewports), pick(1, [sidebarShortcut()]), pick(1, [clipboard(true), clipboard(false)])];
  if (jumps.length) branches.push(pick(3, jumps));
  return { branches };
});
