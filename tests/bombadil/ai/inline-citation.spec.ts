import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/inline-citation");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/inline-citation", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const links = extract((s: State) => [...s.document.querySelectorAll(".ds-icite__trigger")].map((a) => ({
  href: a.getAttribute("href"), name: a.getAttribute("aria-label") ?? "", rel: a.getAttribute("rel"), target: a.getAttribute("target"),
})));
export const trigger_is_safe_named_link = always(() => links.current.every((l) => !!l.href && l.name.startsWith("Source: ") && l.rel === "noopener noreferrer" && l.target === "_blank"));
const cards = extract((s: State) => [...s.document.querySelectorAll(".ds-icite__card")].map((c) => {
  const m = (c.querySelector(".ds-icite__count")?.textContent ?? "").match(/^(\d+)\/(\d+)$/);
  return { ok: !c.querySelector(".ds-icite__count") || (!!m && Number(m[1]) >= 1 && Number(m[1]) <= Number(m[2])),
    arrows: [...c.querySelectorAll(".ds-icite__arrow")].every((b) => !!b.getAttribute("aria-label")),
    links: [...c.querySelectorAll("a")].every((a) => a.getAttribute("rel") === "noopener noreferrer") };
}));
export const card_counter_in_range = always(() => cards.current.every((c) => c.ok));
export const card_arrows_named = always(() => cards.current.every((c) => c.arrows));
export const card_links_safe = always(() => cards.current.every((c) => c.links));
