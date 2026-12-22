import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/queue", { widths: [1280, 390] });
const items = extract((s: State) => [...s.document.querySelectorAll(".ds-queue__item")].map((i) => {
  const cb = i.querySelector('[role="checkbox"]');
  return { done: i.hasAttribute("data-completed"), aria: cb?.getAttribute("aria-checked"), name: cb?.getAttribute("aria-label"), section: i.closest("ul")?.getAttribute("aria-label") };
}));
export const queue_checkbox_matches_completed = always(() => items.current.every((i) => i.aria === String(i.done)));
export const queue_checkbox_named = always(() => items.current.every((i) => !!i.name));
export const queue_items_in_matching_section = always(() => items.current.every((i) => i.done === (i.section === "Completed")));
// The drawn circle is 16px, under the 24px minimum target: its ::before hit strip reaches 4px past the border box
// on every side (inset -5px, against the padding box, so it also covers the 1px border).
const indicators = extract((s: State) => [...s.document.querySelectorAll<HTMLElement>(".ds-queue__indicator")].map((el) => ({
  inset: getComputedStyle(el, "::before").inset, w: el.getBoundingClientRect().width,
})));
export const queue_indicator_has_24px_hit_area = always(() => indicators.current.every((i) => i.inset === "-5px" && i.w === 16));
// Rows and the queue itself stay inside their host and never scroll sideways.
const boxes = extract((s: State) => [...s.document.querySelectorAll<HTMLElement>(".ds-queue")].map((c) => {
  const r = c.getBoundingClientRect(), p = c.parentElement?.getBoundingClientRect();
  return { fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1), noInnerScroll: c.scrollWidth <= c.clientWidth + 1 };
}));
export const queue_fits_its_parent = always(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll));
