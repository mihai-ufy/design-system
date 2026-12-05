import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/attachment");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/attachment", { widths: [1280, 390] });
const chips = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment")].map((c) => ({
  label: (c.getAttribute("aria-label") ?? "").trim(), name: (c.querySelector(".ds-attachment__name")?.textContent ?? "").trim(),
  removeLabel: c.querySelector(".ds-attachment__remove")?.getAttribute("aria-label") ?? null,
  removeType: c.querySelector(".ds-attachment__remove")?.getAttribute("type") ?? null,
})));
export const chip_is_labelled = always(() => chips.current.every((c) => c.label.length > 0));
export const remove_button_names_its_file = always(() => chips.current.every((c) => c.removeLabel === null || (c.removeLabel.length > 0 && c.removeType === "button")));
