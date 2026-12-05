import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/sources");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/sources", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const ss = extract((s: State) => [...s.document.querySelectorAll(".ds-sources")].map((r) => ({
  expanded: r.querySelector(".ds-sources__trigger")?.getAttribute("aria-expanded"),
  links: [...r.querySelectorAll(".ds-sources__link")].map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target") })),
})));
export const sources_links_safe = always(() => ss.current.every((x) => x.links.every((l) => !!l.href && l.target === "_blank" && (l.rel ?? "").includes("noopener"))));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const sources_links_only_when_expanded = always(eventually(() => ss.current.every((x) => x.expanded === "true" || x.links.length === 0)).within(1, "seconds"));
