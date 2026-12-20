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
