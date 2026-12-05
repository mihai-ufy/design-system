import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/message");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/message", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const br = extract((s: State) => [...s.document.querySelectorAll(".ds-msg__branch")].map((b) => {
  const m = (b.querySelector(".ds-msg__branch-count")?.textContent ?? "").match(/^(\d+) \/ (\d+)$/);
  const prev = b.querySelector("[aria-label='Previous version']") as HTMLButtonElement | null;
  const next = b.querySelector("[aria-label='Next version']") as HTMLButtonElement | null;
  return { i: m ? Number(m[1]) : NaN, n: m ? Number(m[2]) : NaN, prevDis: prev?.getAttribute("aria-disabled") === "true", nextDis: next?.getAttribute("aria-disabled") === "true" };
}));
export const branch_index_in_range = always(() => br.current.every((b) => b.i >= 1 && b.i <= b.n && b.n > 1));
// aria-disabled, not disabled, at the edges: the button stays focused when it runs out.
export const branch_buttons_disabled_at_edges = always(() => br.current.every((b) => b.prevDis === (b.i === 1) && b.nextDis === (b.i === b.n)));
const act = extract((s: State) => ({
  toolbars: [...s.document.querySelectorAll(".ds-msg__actions")].map((t) => t.getAttribute("role") === "toolbar" && !!t.getAttribute("aria-label")),
  btns: [...s.document.querySelectorAll(".ds-msg__actions button")].map((b) => !!b.getAttribute("aria-label")),
  arts: [...s.document.querySelectorAll("article.ds-msg")].map((a) => / message$/.test(a.getAttribute("aria-label") ?? "")),
  pressed: [...s.document.querySelectorAll(".ds-msg__actions button[aria-pressed]")].map((b) => ["true", "false"].includes(b.getAttribute("aria-pressed")!)),
}));
export const toolbars_labelled = always(() => act.current.toolbars.every(Boolean));
export const action_buttons_named = always(() => act.current.btns.every(Boolean));
export const messages_labelled = always(() => act.current.arts.every(Boolean));
export const pressed_state_is_boolean = always(() => act.current.pressed.every(Boolean));
