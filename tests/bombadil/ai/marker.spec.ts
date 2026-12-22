import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/marker", { widths: [1280, 390] });
const markers = extract((s: State) => [...s.document.querySelectorAll(".ds-marker")].map((m) => ({
  variant: m.getAttribute("data-variant"), cls: m.className,
  iconsHidden: [...m.querySelectorAll(".ds-marker__icon")].every((i) => i.getAttribute("aria-hidden") === "true"),
  fits: m.scrollWidth <= m.clientWidth + 1,
})));
export const variant_matches_class = always(() => markers.current.every((m) => ["default", "border", "separator"].includes(m.variant ?? "") && m.cls.includes(`ds-marker--${m.variant}`) && !m.cls.includes("undefined")));
export const icons_are_decorative = always(() => markers.current.every((m) => m.iconsHidden));
// A long unbreakable label must break inside the marker, not spill past a narrow host (200px demo).
export const markers_fit_inside_themselves = always(() => markers.current.every((m) => m.fits));
