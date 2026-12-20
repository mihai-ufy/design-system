import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/combobox", { widths: [1280, 390] });
const boxes = extract((s: State) => [...s.document.querySelectorAll("input[role=combobox].ds-combobox__input")].map((i) => {
  const list = s.document.getElementById(i.getAttribute("aria-controls") ?? "");
  const ad = i.getAttribute("aria-activedescendant");
  const expanded = i.getAttribute("aria-expanded") === "true";
  return {
    expanded,
    listExists: !!list,
    adOk: ad === null || (!!s.document.getElementById(ad) && expanded),
    labelled: !!s.document.querySelector(`label[for="${i.id}"]`),
  };
}));
export const expanded_iff_listbox_rendered = always(() => boxes.current.every((b) => b.expanded === b.listExists));
export const activedescendant_resolves = always(() => boxes.current.every((b) => b.adOk));
export const inputs_labelled = always(() => boxes.current.every((b) => b.labelled));

const active = extract((s: State) => [...s.document.querySelectorAll(".ds-combobox__option[data-active]")].map((e) => e.getAttribute("aria-disabled")));
export const active_option_never_disabled = always(() => active.current.every((d) => d !== "true"));
