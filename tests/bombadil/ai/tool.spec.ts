import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/tool");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/tool", { widths: [1280, 390] });
const tools = extract((s: State) => [...s.document.querySelectorAll(".ds-tool")].map((t) => {
  const tr = t.querySelector(".ds-tool__trigger");
  return { expanded: tr?.getAttribute("aria-expanded"), content: !!t.querySelector(".ds-tool__content"), name: t.querySelector(".ds-tool__name")?.textContent ?? "",
    state: t.querySelector(".ds-tool__status")?.getAttribute("data-state") ?? "", badge: t.querySelector(".ds-tool__status")?.textContent ?? "" };
}));
const LABELS: Record<string, string> = { "input-streaming": "Pending", "input-available": "Running", "approval-requested": "Awaiting approval", "output-available": "Completed", "output-error": "Error", "output-denied": "Denied", interrupted: "Interrupted" };
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const tool_expanded_matches_content = always(eventually(() => tools.current.every((t) => (t.expanded === "true") === t.content)).within(1, "seconds"));
export const tool_has_name_and_state = always(() => tools.current.every((t) => t.name.length > 0 && t.state in LABELS));
export const tool_badge_matches_state = always(() => tools.current.every((t) => t.badge.includes(LABELS[t.state])));
