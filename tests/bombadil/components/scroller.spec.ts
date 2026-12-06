import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/scroller", { widths: [1280, 390] });
const sc = extract((s: State) => [...s.document.querySelectorAll(".ds-scroller")].map((e) => {
  const h = e.classList.contains("ds-scroller--horizontal");
  const el = e as HTMLElement;
  const [pos, size, view] = h ? [Math.abs(el.scrollLeft), el.scrollWidth, el.clientWidth] : [el.scrollTop, el.scrollHeight, el.clientHeight];
  return { start: e.hasAttribute("data-start"), end: e.hasAttribute("data-end"), pos, size, view, tab: e.getAttribute("tabindex"), role: e.getAttribute("role") };
}));
export const scroller_focusable_region = always(() => sc.current.every((e) => e.tab === "0" && e.role === "region"));
// A box that doesn't overflow shows no fade: the flags follow resizes too (ResizeObserver), not only scroll events.
export const scroller_no_edge_when_not_overflowing = always(() => sc.current.every((e) => e.size > e.view || (!e.start && !e.end)));
