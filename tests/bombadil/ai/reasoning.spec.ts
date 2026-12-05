import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/reasoning");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/reasoning", { widths: [1280, 390] });
const rs = extract((s: State) => [...s.document.querySelectorAll(".ds-reasoning")].map((r) => {
  const t = r.querySelector(".ds-reasoning__trigger");
  return { expanded: t?.getAttribute("aria-expanded"), state: r.querySelector(".ds-reasoning__content")?.getAttribute("data-expanded") ?? null,
    label: r.querySelector(".ds-reasoning__label")?.textContent ?? "", shimmer: !!r.querySelector(".ds-reasoning__label--shimmer") };
}));
export const reasoning_expanded_is_boolean = always(() => rs.current.every((r) => r.expanded === "true" || r.expanded === "false"));
export const reasoning_has_label = always(() => rs.current.every((r) => r.label.length > 0));
export const reasoning_shimmer_only_while_thinking = always(() => rs.current.every((r) => r.shimmer === (r.label === "Thinking...")));
