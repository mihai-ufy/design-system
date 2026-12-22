import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/button-group", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group")].map((g) => ({ role: g.getAttribute("role"), orient: g.getAttribute("data-orientation"), cls: g.classList.contains("ds-btn-group--" + g.getAttribute("data-orientation")) })));
export const group_semantics = always(() => groups.current.every((g) => g.role === "group" && (g.orient === "horizontal" || g.orient === "vertical") && g.cls));
const btns = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group button")].map((b) => ((b.textContent ?? "").trim() || b.getAttribute("aria-label") || "").length > 0));
export const group_buttons_named = always(() => btns.current.every(Boolean));
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group")].map((g) => {
  const rect = g.getBoundingClientRect();
  const parentRect = g.parentElement?.getBoundingClientRect();
  const heights = [...g.querySelectorAll(":scope > .ds-btn")].map((b) => Math.round(b.getBoundingClientRect().height));
  const seps = [...g.querySelectorAll(":scope > .ds-btn-group__separator")].map((sep) => sep.getAttribute("aria-orientation"));
  return {
    fitsParent: !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1),
    noInnerScroll: g.scrollWidth <= g.clientWidth + 1,
    equalHeights: heights.length < 2 || heights.every((h) => Math.abs(h - heights[0]) <= 1),
    // A separator divides along the group: vertical in a horizontal group, horizontal in a vertical one.
    sepsMatch: seps.every((o) => o === (g.getAttribute("data-orientation") === "vertical" ? "horizontal" : "vertical")),
  };
}));
// The long-label demo (a 200px container) must break inside it, not push past it.
// Eventually: a group can be mid-resize when the viewport width switches.
export const group_fits_its_parent = always(eventually(() => boxes.current.every((x) => x.fitsParent)).within(1, "seconds"));
export const group_no_inner_sideways_scroll = always(eventually(() => boxes.current.every((x) => x.noInnerScroll)).within(1, "seconds"));
// align-items: stretch with height: auto: mixed sizes share one height, so the seams stay aligned.
export const group_buttons_share_a_height = always(eventually(() => boxes.current.every((x) => x.equalHeights)).within(1, "seconds"));
export const group_separators_match_the_group = always(eventually(() => boxes.current.every((x) => x.sepsMatch)).within(1, "seconds"));
// Seam merging is only for buttons directly next to each other: a separator in between keeps both
// neighbours rounded and unpulled, so the divider is not covered by a neighbour's border.
const seams = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group")].map((g) => {
  const vertical = g.getAttribute("data-orientation") === "vertical";
  return [...g.children].map((child) => {
    const cs = getComputedStyle(child);
    const px = (v: string) => Number.parseFloat(v) || 0;
    return {
      isBtn: child.classList.contains("ds-btn"),
      isSep: child.classList.contains("ds-btn-group__separator"),
      vertical,
      prevBtn: child.previousElementSibling?.classList.contains("ds-btn") ?? false,
      nextBtn: child.nextElementSibling?.classList.contains("ds-btn") ?? false,
      margin: px(vertical ? cs.marginBlockStart : cs.marginInlineStart),
      // The radii on the edge shared with a neighbour: inline-start/end horizontally, block-start/end vertically.
      start: vertical ? [cs.borderStartStartRadius, cs.borderStartEndRadius] : [cs.borderStartStartRadius, cs.borderEndStartRadius],
      end: vertical ? [cs.borderEndStartRadius, cs.borderEndEndRadius] : [cs.borderStartEndRadius, cs.borderEndEndRadius],
      orient: child.getAttribute("aria-orientation"),
      rect: (() => { const r = child.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; })(),
      prevRect: (() => { const r = child.previousElementSibling?.getBoundingClientRect(); return r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom } : null; })(),
      nextRect: (() => { const r = child.nextElementSibling?.getBoundingClientRect(); return r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom } : null; })(),
    };
  });
}));
const parsed = (v: string) => Number.parseFloat(v) || 0;
export const group_merges_only_adjacent_buttons = always(eventually(() => seams.current.flat().filter((c) => c.isBtn).every((b) => (
  (b.prevBtn ? b.margin === -1 && b.start.every((r) => parsed(r) === 0) : b.margin === 0 && b.start.every((r) => parsed(r) > 0)) &&
  (b.nextBtn ? b.end.every((r) => parsed(r) === 0) : b.end.every((r) => parsed(r) > 0))
))).within(1, "seconds"));
export const group_separators_are_visible = always(eventually(() => seams.current.flat().filter((c) => c.isSep).every((sep) => {
  const vertical = sep.orient === "vertical";
  const thin = vertical ? Math.abs(sep.rect.width - 1) <= 0.5 && sep.rect.height > 1 : Math.abs(sep.rect.height - 1) <= 0.5 && sep.rect.width > 1;
  const beforePrev = !sep.prevRect || (vertical ? sep.prevRect.right <= sep.rect.left + 1 : sep.prevRect.bottom <= sep.rect.top + 1);
  const beforeNext = !sep.nextRect || (vertical ? sep.rect.right <= sep.nextRect.left + 1 && sep.rect.left < sep.nextRect.left : sep.rect.bottom <= sep.nextRect.top + 1 && sep.rect.top < sep.nextRect.top);
  return thin && beforePrev && beforeNext;
})).within(1, "seconds"));
// Hovering or focusing a group button raises it (z-index) but must not lift it 1px out of the seam.
const lifts = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group > .ds-btn")].map((b) => getComputedStyle(b).transform));
export const group_buttons_do_not_lift = always(eventually(() => lifts.current.every((t) => t === "none")).within(1, "seconds"));
