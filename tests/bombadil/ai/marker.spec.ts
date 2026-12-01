import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/marker");
const markers = extract((s: State) => [...s.document.querySelectorAll(".ds-marker")].map((m) => ({
  variant: m.getAttribute("data-variant"), cls: m.className,
  iconsHidden: [...m.querySelectorAll(".ds-marker__icon")].every((i) => i.getAttribute("aria-hidden") === "true"),
})));
export const variant_matches_class = always(() => markers.current.every((m) => ["default", "border", "separator"].includes(m.variant ?? "") && m.cls.includes(`ds-marker--${m.variant}`) && !m.cls.includes("undefined")));
export const icons_are_decorative = always(() => markers.current.every((m) => m.iconsHidden));
