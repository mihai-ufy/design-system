import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/model-selector");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/model-selector", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const ms = extract((s: State) => ({
  triggers: [...s.document.querySelectorAll(".ds-model-selector__trigger")].map((t) => ({
    name: (t.getAttribute("aria-label") ?? "").length > 0, expanded: t.getAttribute("aria-expanded"), text: (t.querySelector(".ds-model-selector__name")?.textContent ?? "").trim(),
  })),
  menus: [...s.document.querySelectorAll(".ds-model-selector__content")].map((m) => {
    const r = [...m.querySelectorAll("[role=menuitemradio]")];
    return { role: m.getAttribute("role"), checked: r.filter((x) => x.getAttribute("aria-checked") === "true").length, all: r.every((x) => ["true", "false"].includes(x.getAttribute("aria-checked") ?? "")) };
  }),
}));
export const triggers_named_with_state = always(() => ms.current.triggers.every((t) => t.name && (t.expanded === "true" || t.expanded === "false") && t.text.length > 0));
export const open_menu_has_one_checked_item = always(() => ms.current.menus.every((m) => m.role === "menu" && m.all && m.checked <= 1));
