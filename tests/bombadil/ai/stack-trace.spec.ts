import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/stack-trace");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/stack-trace", { widths: [1280, 390] });
const sts = extract((s: State) => [...s.document.querySelectorAll(".ds-stacktrace")].map((r) => {
  const t = r.querySelector(".ds-stacktrace__toggle");
  const ctl = t?.getAttribute("aria-controls") ?? "";
  const hidden = r.querySelector(".ds-stacktrace__filter")?.textContent?.match(/Show (\d+)/)?.[1];
  const frames = [...r.querySelectorAll(".ds-stacktrace__frame")];
  const internal = frames.filter((f) => f.classList.contains("ds-stacktrace__frame--internal")).length;
  const cb = r.querySelector(".ds-stacktrace__filter input") as HTMLInputElement | null;
  return { expanded: t?.getAttribute("aria-expanded"), body: !!r.querySelector(".ds-stacktrace__body"), bodyId: r.querySelector(".ds-stacktrace__body")?.id ?? null, ctl,
    frames: frames.length, internal, hidden: hidden === undefined ? null : Number(hidden), showInternal: cb?.checked ?? null };
}));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const stacktrace_expanded_matches_body = always(eventually(() => sts.current.every((x) => (x.expanded === "true") === x.body)).within(1, "seconds"));
export const stacktrace_controls_points_to_body = always(() => sts.current.every((x) => !x.body || x.bodyId === x.ctl));
export const stacktrace_internal_filter_consistent = always(() => sts.current.every((x) => !x.body || x.showInternal === null || (x.showInternal ? x.internal === x.hidden : x.internal === 0)));
