import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, focusSettles, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/alert-dialog");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/components/alert-dialog", { widths: [1280, 600, 390] });
const dlg = extract((s: State) => {
  // Open ones: a dialog animating out (data-closed) has already given focus back.
  const d = [...s.document.querySelectorAll('[role="alertdialog"]:not([data-closed])')];
  const el = d[0] as HTMLElement | undefined;
  return {
    count: d.length,
    labelled: !!el && !!el.getAttribute("aria-labelledby") && !!s.document.getElementById(el.getAttribute("aria-labelledby")!),
    focusInside: !!el && el.contains(s.document.activeElement),
    buttons: el ? el.querySelectorAll("button").length : 0,
  };
});
export const at_most_one_dialog = always(() => dlg.current.count <= 1);
export const open_dialog_is_labelled = always(() => dlg.current.count === 0 || dlg.current.labelled);
export const open_dialog_traps_focus = focusSettles(() => dlg.current.count === 0 || dlg.current.focusInside);
export const open_dialog_has_two_buttons = always(() => dlg.current.count === 0 || dlg.current.buttons === 2);
