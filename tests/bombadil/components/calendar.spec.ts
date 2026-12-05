import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/calendar", { widths: [1280, 390] });
const cal = extract((s: State) => [...s.document.querySelectorAll(".ds-calendar")].map((c) => {
  const cells = [...c.querySelectorAll("[role=gridcell]")] as HTMLButtonElement[];
  const stops = cells.filter((x) => x.getAttribute("tabindex") === "0");
  return { n: cells.length, stops: stops.length, stopDisabled: stops.some((x) => x.disabled), selected: cells.filter((x) => x.getAttribute("aria-selected") === "true").length, title: (c.querySelector(".ds-calendar__title")?.textContent ?? "").trim() };
}));
export const calendar_grid_valid = always(() => cal.current.every((c) => c.n === 42 && c.selected <= 1 && c.title.length > 0));
export const calendar_single_tab_stop = always(() => cal.current.every((c) => c.stops === 1 && !c.stopDisabled));
