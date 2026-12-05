import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/queue");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/queue", { widths: [1280, 390] });
const items = extract((s: State) => [...s.document.querySelectorAll(".ds-queue__item")].map((i) => {
  const cb = i.querySelector('[role="checkbox"]');
  return { done: i.hasAttribute("data-completed"), aria: cb?.getAttribute("aria-checked"), name: cb?.getAttribute("aria-label"), section: i.closest("ul")?.getAttribute("aria-label") };
}));
export const queue_checkbox_matches_completed = always(() => items.current.every((i) => i.aria === String(i.done)));
export const queue_checkbox_named = always(() => items.current.every((i) => !!i.name));
export const queue_items_in_matching_section = always(() => items.current.every((i) => i.done === (i.section === "Completed")));
