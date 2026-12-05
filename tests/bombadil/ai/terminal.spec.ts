import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/terminal");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/terminal", { widths: [1280, 390] });
const terms = extract((s: State) => [...s.document.querySelectorAll(".ds-terminal")].map((t) => {
  const log = t.querySelector('[role="log"]') as HTMLElement | null;
  const out = (log?.textContent ?? "").trim();
  const copy = t.querySelector('[aria-label="Copy output"]') as HTMLButtonElement | null;
  const clear = t.querySelector('[aria-label="Clear output"]') as HTMLButtonElement | null;
  return { hasLog: !!log, name: log?.getAttribute("aria-label"), tab: log?.getAttribute("tabindex"), empty: out === "No output yet." || out === "",
    copyDisabled: copy?.disabled ?? null, clearDisabled: clear ? clear.getAttribute("aria-disabled") === "true" : null, escapes: out.includes("\u001b"), maxH: log?.style.maxHeight ?? "" };
}));
export const terminal_log_named_and_focusable = always(() => terms.current.every((t) => t.hasLog && !!t.name && t.tab === "0"));
export const terminal_no_raw_escape_codes = always(() => terms.current.every((t) => !t.escapes));
// Clear is aria-disabled (it empties the output, and stays focused); Copy is disabled.
export const terminal_buttons_disabled_when_empty = always(() => terms.current.every((t) => (t.copyDisabled === null || t.copyDisabled === t.empty) && (t.clearDisabled === null || t.clearDisabled === t.empty)));
