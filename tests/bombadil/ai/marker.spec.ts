import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/marker");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/marker", { widths: [1280, 390] });
const markers = extract((s: State) => [...s.document.querySelectorAll(".ds-marker")].map((m) => ({
  variant: m.getAttribute("data-variant"), cls: m.className,
  iconsHidden: [...m.querySelectorAll(".ds-marker__icon")].every((i) => i.getAttribute("aria-hidden") === "true"),
})));
export const variant_matches_class = always(() => markers.current.every((m) => ["default", "border", "separator"].includes(m.variant ?? "") && m.cls.includes(`ds-marker--${m.variant}`) && !m.cls.includes("undefined")));
export const icons_are_decorative = always(() => markers.current.every((m) => m.iconsHidden));
