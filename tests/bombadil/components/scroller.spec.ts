import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/scroller", { widths: [1280, 390] });
const sc = extract((s: State) => [...s.document.querySelectorAll(".ds-scroller")].map((e) => {
  const h = e.classList.contains("ds-scroller--horizontal");
  const el = e as HTMLElement;
  const [pos, size, view] = h ? [Math.abs(el.scrollLeft), el.scrollWidth, el.clientWidth] : [el.scrollTop, el.scrollHeight, el.clientHeight];
  const r = el.getBoundingClientRect(), p = el.parentElement?.getBoundingClientRect();
  return {
    start: e.hasAttribute("data-start"), end: e.hasAttribute("data-end"), pos, size, view,
    tab: e.getAttribute("tabindex"), role: e.getAttribute("role"),
    orientation: (e.className.match(/ds-scroller--(\S+)/) ?? [])[1] ?? "",
    fits: !p || (r.left >= p.left - 1 && r.right <= p.right + 1 && r.top >= p.top - 1 && r.bottom <= p.bottom + 1),
    // The hidden cross axis must not keep overflow: long words break inside a vertical box.
    crossOverflow: h ? el.scrollHeight > el.clientHeight + 1 : el.scrollWidth > el.clientWidth + 1,
    mask: s.window.getComputedStyle(el).maskImage,
  };
}));
export const scroller_focusable_region = always(() => sc.current.every((e) => e.tab === "0" && e.role === "region"));
// Only the two orientations the stylesheet draws, and every box stays inside its host.
export const scroller_orientation_and_fit = always(() => sc.current.every((e) => ["vertical", "horizontal"].includes(e.orientation) && e.fits && !e.crossOverflow));
// The flags are the scroll position, with 1px of tolerance at both ends; they follow resizes (ResizeObserver)
// and content growth (MutationObserver), not only scroll events.
export const scroller_edge_flags_follow_scroll = always(eventually(() => sc.current.every((e) =>
  e.start === (e.pos > 1) && e.end === (e.pos + e.view < e.size - 1))).within(1, "seconds"));
// The fade never claims a fixed 24px: it is capped at a quarter of the box, so a short box keeps an opaque middle.
export const scroller_fade_is_capped = always(() => sc.current.every((e) => !e.mask || e.mask.includes("min(")));
