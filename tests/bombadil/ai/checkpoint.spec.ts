import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/checkpoint");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/checkpoint", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const cps = extract((s: State) => [...s.document.querySelectorAll(".ds-checkpoint")].map((c) => ({
  role: c.getAttribute("role"), cls: c.className, rule: c.querySelector(".ds-checkpoint__rule")?.getAttribute("aria-hidden") ?? null,
  btnsNamed: [...c.querySelectorAll("button")].every((b) => (b.textContent ?? "").trim().length > 0 || !!b.getAttribute("aria-label")),
})));
export const interactive_content_not_hidden_by_role = always(() => cps.current.every((c) => c.role !== "separator"));
export const rule_is_decorative = always(() => cps.current.every((c) => c.rule === "true"));
export const trigger_buttons_named = always(() => cps.current.every((c) => c.btnsNamed));
export const no_stray_class_tokens = always(() => cps.current.every((c) => !c.cls.includes("undefined") && !/\s$/.test(c.cls)));
