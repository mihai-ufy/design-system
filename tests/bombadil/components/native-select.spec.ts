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
export const selects_are_named = always(() => sels.current.every((x) => x.named));
// Forwarded attributes are cleaned: a present aria name, id or name is non-blank, and the wrapper carries
// only design-system classes (a `class={123}` would land a bare "123" token).
const attrs = extract((s: State) => [...s.document.querySelectorAll(".ds-native-select__select")].map((e) => ({
  ariaLabel: e.getAttribute("aria-label"), ariaLabelledby: e.getAttribute("aria-labelledby"),
  id: e.getAttribute("id"), name: e.getAttribute("name"),
  wrapperClasses: [...(e.closest(".ds-native-select")?.classList ?? [])],
})));
const nonBlank = (v: string | null) => v === null || v.trim().length > 0;
export const forwarded_attributes_are_nonblank = always(() => attrs.current.every((x) => nonBlank(x.ariaLabel) && nonBlank(x.ariaLabelledby) && nonBlank(x.id) && nonBlank(x.name)));
export const wrapper_classes_are_design_system = always(() => attrs.current.every((x) => x.wrapperClasses.every((c) => c.startsWith("ds-native-select"))));

// Every drawn option is well formed: non-blank text, and an empty value only for a disabled placeholder.
const wellFormed = extract((s: State) => [...s.document.querySelectorAll(".ds-native-select__select option")].map((o) => ({
  text: o.textContent?.trim() ?? "", value: o.value, disabled: o.disabled,
})));
export const options_are_well_formed = always(() => wellFormed.current.every((o) => o.text.length > 0 && o.value !== "undefined" && (o.value !== "" || o.disabled)));
// Only the sizes with a stylesheet are drawn.
const sizes = extract((s: State) => [...s.document.querySelectorAll(".ds-native-select")].map((e) => [...e.classList].find((c) => c.startsWith("ds-native-select--") && c !== "ds-native-select--invalid" && c !== "ds-native-select--full")));
export const size_classes_are_known = always(() => sizes.current.every((c) => c === "ds-native-select--sm" || c === "ds-native-select--md" || c === "ds-native-select--lg"));
