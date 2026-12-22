import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/table-pagination", { widths: [1280, 390] });

const bars = extract((s: State) => [...s.document.querySelectorAll(".ds-table-pagination")].map((root) => {
  const m = (root.querySelector(".ds-table-pagination__status")?.textContent ?? "").match(/^Page (\d+) of (\d+)$/);
  const btn = (l: string) => root.querySelector<HTMLButtonElement>(`[aria-label='${l}']`);
  return {
    page: m ? Number(m[1]) : NaN,
    pages: m ? Number(m[2]) : NaN,
    // aria-disabled at the ends: the buttons stay focusable
    prevOff: btn("Previous page")?.getAttribute("aria-disabled") === "true",
    firstOff: btn("First page")?.getAttribute("aria-disabled") === "true",
    nextOff: btn("Next page")?.getAttribute("aria-disabled") === "true",
    lastOff: btn("Last page")?.getAttribute("aria-disabled") === "true",
  };
}));
export const page_within_range = always(() => bars.current.every((b) => b.page >= 1 && b.page <= b.pages));
export const start_buttons_disabled_only_on_first_page = always(() =>
  bars.current.every((b) => b.prevOff === (b.page === 1) && b.firstOff === (b.page === 1)));
export const end_buttons_disabled_only_on_last_page = always(() =>
  bars.current.every((b) => b.nextOff === (b.page === b.pages) && b.lastOff === (b.page === b.pages)));

const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-table-pagination")].map((root) => {
  const r = root.getBoundingClientRect(), p = root.parentElement?.getBoundingClientRect();
  return { fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1), noInnerScroll: root.scrollWidth <= root.clientWidth + 1 };
}));
// The narrow-hosts demo is a 160px host: the summary breaks, the select shrinks and the edge buttons give way
// inside it, so no pagination ever pushes past its parent or scrolls sideways.
export const pagination_fits_its_parent = always(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll));
