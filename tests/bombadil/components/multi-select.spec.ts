import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/multi-select", { widths: [1280, 390] });
const ms = extract((s: State) => [...s.document.querySelectorAll(".ds-combobox")].map((c) => {
  const input = c.querySelector("[role='combobox']");
  const list = c.querySelector("[role='listbox']");
  // After a filtered pick the list un-filters, so the active descendant must name an enabled option in it
  // (an index kept from the filtered list named a different option, and Enter then picked that one).
  const ad = input?.getAttribute("aria-activedescendant");
  const target = ad ? s.document.getElementById(ad) : null;
  const activeDescValid = !ad || (!!target && list?.contains(target) && target.getAttribute("aria-disabled") !== "true");
  const chips = c.querySelectorAll(".ds-combobox__chip").length;
  const sel = list ? list.querySelectorAll("[role='option'][aria-selected='true']").length : -1;
  return {
    chips, sel,
    expanded: input?.getAttribute("aria-expanded") ?? null,
    removeNamed: [...c.querySelectorAll(".ds-combobox__chip-remove")].every((b) => !!b.getAttribute("aria-label")),
    multi: list?.getAttribute("aria-multiselectable") ?? null,
    activeDescValid,
    classes: [...c.classList],
  };
}));
export const combobox_expanded_state_valid = always(() => ms.current.every((c) => c.expanded === "true" || c.expanded === "false"));
export const chip_remove_buttons_named = always(() => ms.current.every((c) => c.removeNamed));
export const multiselectable = always(() => ms.current.every((c) => c.sel === -1 || c.multi === "true"));
// When the listbox lists every option, selected options must equal the chip count (filtering may hide some).
export const selected_options_never_exceed_chips = always(() => ms.current.every((c) => c.sel <= c.chips));
export const active_descendant_names_an_enabled_option = always(() => ms.current.every((c) => c.activeDescValid));
export const roots_carry_only_ds_classes = always(() => ms.current.every((c) => c.classes.every((x) => x.startsWith("ds-"))));
