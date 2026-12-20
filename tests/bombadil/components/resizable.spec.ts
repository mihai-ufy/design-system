import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/resizable", { widths: [1280, 390] });
const handles = extract((s: State) => [...s.document.querySelectorAll('.ds-resizable__handle[role="separator"]')].map((h) => ({
  now: Number(h.getAttribute("aria-valuenow")), min: Number(h.getAttribute("aria-valuemin")), max: Number(h.getAttribute("aria-valuemax")),
})));
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-resizable")].map((g) => {
  const panels = [...g.querySelectorAll(":scope > .ds-resizable__panel")].map((p) => Number(getComputedStyle(p).flexGrow));
  return { total: panels.reduce((a, b) => a + b, 0), count: panels.length };
}));
export const resizable_value_within_bounds = always(() => handles.current.every((h) => h.now >= h.min && h.now <= h.max));
export const resizable_panels_sum_to_100 = always(() => groups.current.every((g) => g.count === 0 || Math.abs(g.total - 100) < 0.5));

const grips = extract((s: State) => [...s.document.querySelectorAll(".ds-resizable__grip")].map((g) => {
  const r = g.getBoundingClientRect();
  return { w: r.width, h: r.height };
}));
// A grip inside a 1px handle must not shrink to the handle's width: both axes keep their designed size.
export const resizable_grip_not_squashed = always(() => grips.current.every((g) => g.w >= 14 && g.h >= 14));
