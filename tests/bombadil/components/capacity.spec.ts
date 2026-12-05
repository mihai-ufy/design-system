import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/capacity", { widths: [1280, 390] });
const meters = extract((s: State) => [...s.document.querySelectorAll(".ds-capacity")].map((m) => ({ now: Number(m.getAttribute("aria-valuenow")), max: Number(m.getAttribute("aria-valuemax")), on: m.querySelectorAll(".ds-capacity__seg--on").length, total: m.querySelectorAll(".ds-capacity__seg").length, label: m.getAttribute("aria-label") })));
export const capacity_in_bounds = always(() => meters.current.every((m) => m.now >= 0 && m.now <= m.max && m.on <= m.total && !!m.label));
export const capacity_fill_matches = always(() => meters.current.every((m) => m.on === Math.round((m.now / m.max) * m.total)));
