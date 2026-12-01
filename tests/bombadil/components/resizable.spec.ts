import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/resizable");
const handles = extract((s: State) => [...s.document.querySelectorAll('.ds-resizable__handle[role="separator"]')].map((h) => ({
  now: Number(h.getAttribute("aria-valuenow")), min: Number(h.getAttribute("aria-valuemin")), max: Number(h.getAttribute("aria-valuemax")),
})));
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-resizable")].map((g) => {
  const panels = [...g.querySelectorAll(":scope > .ds-resizable__panel")].map((p) => Number(getComputedStyle(p).flexGrow));
  return { total: panels.reduce((a, b) => a + b, 0), count: panels.length };
}));
export const resizable_value_within_bounds = always(() => handles.current.every((h) => h.now >= h.min && h.now <= h.max));
export const resizable_panels_sum_to_100 = always(() => groups.current.every((g) => g.count === 0 || Math.abs(g.total - 100) < 0.5));
