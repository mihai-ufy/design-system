import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/plan");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/plan", { widths: [1280, 390] });
const plans = extract((s: State) => [...s.document.querySelectorAll(".ds-plan")].map((p) => {
  const trig = p.querySelector(".ds-plan__toggle");
  const steps = [...p.querySelectorAll(".ds-plan__step")];
  const done = steps.filter((x) => x.classList.contains("ds-plan__step--done") || x.classList.contains("ds-plan__step--skipped")).length;
  const bar = p.querySelector('[role="progressbar"]');
  return { expanded: trig?.getAttribute("aria-expanded"), listShown: !!p.querySelector(".ds-plan__steps"), steps: steps.length,
    done, now: bar?.getAttribute("aria-valuenow"), max: bar?.getAttribute("aria-valuemax"), badge: p.querySelector(".ds-plan__title")?.textContent ?? "" };
}));
// The steps stay mounted while they animate closed: the list follows aria-expanded within a second.
export const plan_aria_expanded_matches_list = always(eventually(() => plans.current.every((p) => (p.expanded === "true") === p.listShown)).within(1, "seconds"));
export const plan_progress_matches_steps = always(() => plans.current.every((p) => !p.listShown || p.now === String(p.done)));
export const plan_badge_shows_count = always(() => plans.current.every((p) => !p.listShown || p.badge.includes(`${p.done}/${p.steps}`)));
const checks = extract((s: State) => [...s.document.querySelectorAll(".ds-plan__check")].map((b) => ({ pressed: b.getAttribute("aria-pressed"), name: b.getAttribute("aria-label") })));
export const plan_checks_labelled = always(() => checks.current.every((c) => (c.pressed === "true" || c.pressed === "false") && !!c.name));
