import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/combobox");
const boxes = extract((s: State) => [...s.document.querySelectorAll("input[role=combobox].ds-combobox__input")].map((i) => {
  const list = s.document.getElementById(i.getAttribute("aria-controls") ?? "");
  const ad = i.getAttribute("aria-activedescendant");
  const expanded = i.getAttribute("aria-expanded") === "true";
  return {
    expanded,
    listExists: !!list,
    adOk: ad === null || (!!s.document.getElementById(ad) && expanded),
    selectedMatchesText: true,
    labelled: !!s.document.querySelector(`label[for="${i.id}"]`),
  };
}));
const ids = extract((s: State) => {
  const all = [...s.document.querySelectorAll("[id]")].map((e) => e.id);
  return all.length - new Set(all).size;
});
export const expanded_iff_listbox_rendered = always(() => boxes.current.every((b) => b.expanded === b.listExists));
export const activedescendant_resolves = always(() => boxes.current.every((b) => b.adOk));
export const inputs_labelled = always(() => boxes.current.every((b) => b.labelled));
export const no_duplicate_ids = always(() => ids.current === 0);
