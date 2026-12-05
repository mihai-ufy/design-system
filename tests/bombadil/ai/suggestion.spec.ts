import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/suggestion");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/suggestion", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-suggestions")].map((g) => ({
  role: g.getAttribute("role"), name: g.getAttribute("aria-label"),
  buttons: [...g.querySelectorAll("button")].map((b) => ({ text: (b.textContent ?? "").trim(), type: b.getAttribute("type") })),
})));
export const suggestions_group_named = always(() => groups.current.every((g) => g.role === "group" && !!g.name));
export const suggestions_buttons_named = always(() => groups.current.every((g) => g.buttons.every((b) => b.text.length > 0 && b.type === "button")));
