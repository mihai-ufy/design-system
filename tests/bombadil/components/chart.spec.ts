import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/chart", { widths: [1280, 390] });
const charts = extract((s: State) => [...s.document.querySelectorAll(".ds-chart")].map((c) => ({
  plot: c.querySelector(".ds-chart__plot")?.getAttribute("role") ?? null,
  label: (c.querySelector(".ds-chart__plot")?.getAttribute("aria-label") ?? "").length > 0,
  tooltips: c.querySelectorAll(".ds-chart__tooltip").length,
  rows: c.querySelectorAll("tbody tr").length,
  cols: c.querySelectorAll("thead th").length - 1,
  cells: c.querySelectorAll("tbody td").length,
  nan: [...c.querySelectorAll("svg path, svg rect, svg circle, svg line")].some((e) => /NaN|Infinity/.test(e.outerHTML)),
})));
export const chart_accessible = always(() => charts.current.every((c) => c.plot === "img" && c.label));
export const chart_single_tooltip = always(() => charts.current.every((c) => c.tooltips <= 1));
export const chart_table_complete = always(() => charts.current.every((c) => c.cells === c.rows * c.cols));
export const chart_no_nan_geometry = always(() => charts.current.every((c) => !c.nan));
