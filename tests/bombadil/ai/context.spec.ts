import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/context");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/context", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const trig = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__trigger")].map((b) => ({
  name: (b.textContent ?? "").replace(/\s+/g, " ").trim(), expanded: b.getAttribute("aria-expanded"),
})));
export const trigger_name_states_usage = always(() => trig.current.every((t) => /^Context window \d+% used$/.test(t.name)));
export const trigger_has_expanded_state = always(() => trig.current.every((t) => t.expanded === "true" || t.expanded === "false"));
const bars = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__content [role=progressbar]")].map((p) => ({
  now: Number(p.getAttribute("aria-valuenow")), max: Number(p.getAttribute("aria-valuemax") ?? 100), label: p.getAttribute("aria-label") ?? p.getAttribute("aria-labelledby"),
})));
export const usage_bar_in_bounds = always(() => bars.current.every((b) => b.now >= 0 && b.now <= b.max));
export const usage_bar_labelled = always(() => bars.current.every((b) => !!b.label));
