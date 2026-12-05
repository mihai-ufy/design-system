import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/native-select", { widths: [1280, 390] });
const sels = extract((s: State) => [...s.document.querySelectorAll(".ds-native-select__select")].map((e) => {
  const el = e as HTMLSelectElement;
  const opt = el.selectedOptions[0];
  return {
    hasOptions: el.options.length > 0,
    validSelection: el.options.length === 0 || !!opt,
    selectedValue: el.value,
    selectedDisabled: !!opt?.disabled && el.value !== "",
    named: !!(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.id || el.closest("label")),
    invalid: el.getAttribute("aria-invalid"),
  };
}));
export const selects_have_options = always(() => sels.current.every((x) => x.hasOptions));
export const selection_is_valid = always(() => sels.current.every((x) => x.validSelection));
export const aria_invalid_only_true = always(() => sels.current.every((x) => x.invalid === null || x.invalid === "true"));
