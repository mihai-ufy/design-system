import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/chain-of-thought");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/chain-of-thought", { widths: [1280, 390] });
const cots = extract((s: State) => [...s.document.querySelectorAll(".ds-cot")].map((c) => {
  const t = c.querySelector(".ds-cot__trigger");
  const content = c.querySelector(".ds-cot__content");
  return { expanded: t?.getAttribute("aria-expanded") ?? null, steps: c.querySelectorAll(".ds-cot__step").length, hasContent: !!content,
    active: c.querySelectorAll(".ds-cot__step--active").length, current: c.querySelectorAll('.ds-cot__step[aria-current="step"]').length };
}));
export const trigger_has_expanded_state = always(() => cots.current.every((c) => c.expanded === "true" || c.expanded === "false"));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const collapsed_hides_steps = always(eventually(() => cots.current.every((c) => c.expanded === "true" || c.steps === 0)).within(1, "seconds"));
export const active_step_is_current = always(() => cots.current.every((c) => c.active === c.current));
const srs = extract((s: State) => [...s.document.querySelectorAll(".ds-cot__step")].map((li) => (li.querySelector(".ds-cot__sr")?.textContent ?? "").trim()));
export const every_step_announces_status = always(() => srs.current.every((t) => /^\((Completed|In progress|Pending)\)$/.test(t)));
