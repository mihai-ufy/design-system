import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/task");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/task", { widths: [1280, 390] });
const tasks = extract((s: State) => [...s.document.querySelectorAll(".ds-task")].map((t) => ({
  expanded: t.querySelector(".ds-task__trigger")?.getAttribute("aria-expanded"),
  content: !!t.querySelector(".ds-task__content"),
  title: t.querySelector(".ds-task__title")?.textContent ?? "",
  statusLabelled: [...t.querySelectorAll(".ds-task__status")].every((x) => x.getAttribute("data-status") === "running" || !!x.querySelector("[aria-label]")),
})));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const task_expanded_matches_content = always(eventually(() => tasks.current.every((t) => (t.expanded === "true") === t.content)).within(1, "seconds"));
export const task_has_title = always(() => tasks.current.every((t) => t.title.length > 0));
export const task_status_icons_labelled = always(() => tasks.current.every((t) => t.statusLabelled));
