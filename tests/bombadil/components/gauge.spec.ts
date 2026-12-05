import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/gauge", { widths: [1280, 390] });
const meters = extract((s: State) => [...s.document.querySelectorAll("[role=meter]")].map((m) => ({
  now: Number(m.getAttribute("aria-valuenow")), min: Number(m.getAttribute("aria-valuemin")), max: Number(m.getAttribute("aria-valuemax")),
  name: m.getAttribute("aria-label") ?? "", shown: m.querySelector(".ds-gauge__value")?.textContent ?? null,
})));
export const value_within_bounds = always(() => meters.current.every((m) => m.now >= m.min && m.now <= m.max));
export const meters_are_named = always(() => meters.current.every((m) => m.name.length > 0));
export const shown_value_is_percent = always(() => meters.current.every((m) => m.shown === null || (Number(m.shown) >= 0 && Number(m.shown) <= 100)));
