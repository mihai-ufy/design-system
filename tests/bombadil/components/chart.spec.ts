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
  // A tooltip centred on an edge point must still stay inside the chart root.
  tooltipInside: (() => {
    const tip = c.querySelector(".ds-chart__tooltip"); if (!tip) return true;
    const t = tip.getBoundingClientRect(), r = c.getBoundingClientRect();
    return t.left >= r.left - 1 && t.right <= r.right + 1;
  })(),
})));
export const chart_accessible = always(() => charts.current.every((c) => c.plot === "img" && c.label));
export const chart_single_tooltip = always(() => charts.current.every((c) => c.tooltips <= 1));
export const chart_table_complete = always(() => charts.current.every((c) => c.cells === c.rows * c.cols));
export const chart_no_nan_geometry = always(() => charts.current.every((c) => !c.nan));
export const chart_tooltip_inside = always(() => charts.current.every((c) => c.tooltipInside));
// Degenerate-input guarantees: known kinds only, no NaN/undefined text anywhere, and a chart never spills past its host.
const chartClean = extract((s: State) => [...s.document.querySelectorAll(".ds-chart")].map((c) => ({
  type: (c.className.match(/ds-chart--(\S+)/)?.[1] ?? null) as string | null,
  badText: [...c.querySelectorAll("svg text, tbody, caption")].some((e) => /NaN|Infinity|undefined/.test(e.textContent ?? "")),
  badGeom: [...c.querySelectorAll("svg [height]")].some((e) => Number(e.getAttribute("height")) < 0)
    || [...c.querySelectorAll("svg path")].some((e) => /NaN|Infinity/.test(e.getAttribute("d") ?? "")),
  fits: c.scrollWidth <= c.clientWidth + 1,
})));
export const chart_known_type = always(() => chartClean.current.every((c) => c.type === "line" || c.type === "area" || c.type === "bar"));
export const chart_no_bad_text_or_geometry = always(() => chartClean.current.every((c) => !c.badText && !c.badGeom));
export const chart_fits_host = always(() => chartClean.current.every((c) => c.fits));
