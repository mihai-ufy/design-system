// The properties every page spec checks. A spec re-exports them all with `export * from "../page.ts"` (Bombadil checks
// a spec's named exports), then adds its route's own with `explore(route, options)` from shared.ts and its component's
// properties. A property added here reaches every spec.
import { ariaStates, controlsNamed, focusNotDropped, focusNotObscured, idRefsResolve, layerProperties, noDuplicateIds, noSidewaysScroll } from "./shared.ts";
import { keyboardModel } from "./keyboard.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const focus_not_dropped = focusNotDropped();
export const focus_not_obscured = focusNotObscured();
export const keyboard_model = keyboardModel();
export const id_refs_resolve = idRefsResolve();
export const no_duplicate_ids = noDuplicateIds();
export const controls_named = controlsNamed();
export const aria_states_valid = ariaStates();
export const no_sideways_scroll = noSidewaysScroll();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
