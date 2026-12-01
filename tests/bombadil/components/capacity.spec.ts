import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/capacity");
const meters = extract((s: State) => [...s.document.querySelectorAll(".ds-capacity")].map((m) => ({ now: Number(m.getAttribute("aria-valuenow")), max: Number(m.getAttribute("aria-valuemax")), on: m.querySelectorAll(".ds-capacity__seg--on").length, total: m.querySelectorAll(".ds-capacity__seg").length, label: m.getAttribute("aria-label") })));
export const capacity_in_bounds = always(() => meters.current.every((m) => m.now >= 0 && m.now <= m.max && m.on <= m.total && !!m.label));
export const capacity_fill_matches = always(() => meters.current.every((m) => m.on === Math.round((m.now / m.max) * m.total)));
