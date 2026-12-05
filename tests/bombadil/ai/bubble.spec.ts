import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/bubble");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/bubble", { widths: [1280, 390] });
const bubbles = extract((s: State) => [...s.document.querySelectorAll(".ds-bubble")].map((b) => ({
  v: b.getAttribute("data-variant"), a: b.getAttribute("data-align"), cls: b.className,
})));
export const bubble_data_matches_classes = always(() => bubbles.current.every((b) => b.cls.includes(`ds-bubble--${b.v}`) && b.cls.includes(`ds-bubble--${b.a}`) && !b.cls.includes("undefined")));
const links = extract((s: State) => [...s.document.querySelectorAll("a.ds-bubble__content")].map((a) => ({ href: a.getAttribute("href"), name: (a.textContent ?? "").trim().length > 0 })));
export const interactive_bubble_is_link_with_text = always(() => links.current.every((l) => !!l.href && l.name));
