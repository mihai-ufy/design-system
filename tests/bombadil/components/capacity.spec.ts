import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/capacity", { widths: [1280, 390] });
const meters = extract((s: State) => [...s.document.querySelectorAll(".ds-capacity")].map((m) => ({ now: Number(m.getAttribute("aria-valuenow")), max: Number(m.getAttribute("aria-valuemax")), on: m.querySelectorAll(".ds-capacity__seg--on").length, total: m.querySelectorAll(".ds-capacity__seg").length, label: m.getAttribute("aria-label") })));
export const capacity_in_bounds = always(() => meters.current.every((m) => Number.isFinite(m.now) && Number.isFinite(m.max) && m.max > 0 && m.total >= 1 && m.total <= 100 && m.now >= 0 && m.now <= m.max && m.on <= m.total && !!m.label));
export const capacity_fill_matches = always(() => meters.current.every((m) => m.on === Math.round((m.now / m.max) * m.total)));

const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-capacity")].map((c) => {
  const r = c.getBoundingClientRect(), p = c.parentElement?.getBoundingClientRect();
  const segs = [...c.querySelectorAll<HTMLElement>(".ds-capacity__seg")].map((el) => el.getBoundingClientRect());
  return { fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1), segsInside: segs.every((sr) => sr.left >= r.left - 1 && sr.right <= r.right + 1), noInnerScroll: c.scrollWidth <= c.clientWidth + 1 };
}));
// The narrow-containers demo is a 200px host with forty segments: they must shrink inside it, not push past it.
export const capacity_fits_its_parent = always(() => boxes.current.every((x) => x.fitsParent && x.segsInside && x.noInnerScroll));
