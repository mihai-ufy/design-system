import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, focusSettles, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/modal");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/components/modal", { widths: [1280, 600, 390] });
const dlg = extract((s: State) => {
  // Open ones: a modal animating out (data-closed) is on its way, while focus has gone back to its trigger.
  const ds = [...s.document.querySelectorAll(".ds-modal:not([data-closed])")];
  const a = s.document.activeElement;
  return {
    n: ds.length,
    labelled: ds.every((d) => d.getAttribute("role") === "dialog" && !!d.getAttribute("aria-labelledby") && !!s.document.getElementById(d.getAttribute("aria-labelledby")!)),
    focusInside: ds.length === 0 || ds.some((d) => d.contains(a)),
    closeNamed: [...s.document.querySelectorAll(".ds-modal__close")].every((c) => !!c.getAttribute("aria-label")),
  };
});
export const modal_labelled = always(() => dlg.current.labelled);
export const modal_has_focus_inside_when_open = focusSettles(() => dlg.current.focusInside);
export const close_buttons_named = always(() => dlg.current.closeNamed);
export const at_most_one_modal = always(() => dlg.current.n <= 1);
