import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, focusSettles, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/drawer");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/components/drawer", { widths: [1280, 600, 390] });

const drawers = extract((s: State) => [...s.document.querySelectorAll(".ds-drawer")].map((d) => {
  const ref = (attr: string) => { const id = d.getAttribute(attr); return !!id && !!s.document.getElementById(id)?.textContent?.trim(); };
  return {
    role: d.getAttribute("role"),
    labelled: ref("aria-labelledby"),
    side: /ds-drawer--(left|right|bottom)/.test(d.className),
    focusInside: d.contains(s.document.activeElement),
    close: !!d.querySelector(".ds-modal__close[aria-label]"),
  };
}));
export const open_drawer_is_labelled_dialog = always(() => drawers.current.every((d) => d.role === "dialog" && d.labelled && d.side && d.close));
export const open_drawer_traps_focus = focusSettles(() => drawers.current.every((d) => d.focusInside));
