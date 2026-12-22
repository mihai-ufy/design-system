import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/calendar", { widths: [1280, 390] });
const cal = extract((s: State) => [...s.document.querySelectorAll(".ds-calendar")].map((c) => {
  const cells = [...c.querySelectorAll("[role=gridcell]")] as HTMLButtonElement[];
  const stops = cells.filter((x) => x.getAttribute("tabindex") === "0");
  const grid = c.querySelector(".ds-calendar__grid")?.getBoundingClientRect();
  const box = c.getBoundingClientRect();
  const navs = [...c.querySelectorAll(".ds-calendar__nav")] as HTMLElement[];
  return { n: cells.length, stops: stops.length, stopDisabled: stops.some((x) => x.disabled), selected: cells.filter((x) => x.getAttribute("aria-selected") === "true").length, title: (c.querySelector(".ds-calendar__title")?.textContent ?? "").trim(),
    // The grid must sit inside its own box (a fixed 7 x 36px grid overflowed a narrow host), and every day and nav
    // keeps a tappable size while the columns shrink.
    fits: !!grid && grid.right <= box.right + 1 && grid.left >= box.left - 1,
    named: cells.every((x) => { const label = x.getAttribute("aria-label") ?? ""; return label.length > 0 && label.includes(x.textContent ?? ""); }),
    tappable: cells.every((x) => x.getBoundingClientRect().height >= 24) && navs.length === 2 && navs.every((x) => x.getBoundingClientRect().height >= 24 && x.getBoundingClientRect().width >= 24),
    // No day digit clips (`overflow: hidden`) and the header stays inside the root, at any host width.
    unclipped: cells.every((x) => x.scrollWidth <= x.clientWidth + 1) && !!c.querySelector(".ds-calendar__header") && c.querySelector(".ds-calendar__header")!.scrollWidth <= c.querySelector(".ds-calendar__header")!.clientWidth + 1 };
}));
export const calendar_grid_valid = always(() => cal.current.every((c) => c.n === 42 && c.selected <= 1 && c.title.length > 0));
export const calendar_single_tab_stop = always(() => cal.current.every((c) => c.stops === 1 && !c.stopDisabled));
export const calendar_fits_and_is_named = always(() => cal.current.every((c) => c.fits && c.named));
export const calendar_cells_and_navs_are_tappable = always(() => cal.current.every((c) => c.tappable));
export const calendar_days_and_header_are_unclipped = always(() => cal.current.every((c) => c.unclipped));
