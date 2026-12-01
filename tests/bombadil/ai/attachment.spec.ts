import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/attachment");
const chips = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment")].map((c) => ({
  label: (c.getAttribute("aria-label") ?? "").trim(), name: (c.querySelector(".ds-attachment__name")?.textContent ?? "").trim(),
  removeLabel: c.querySelector(".ds-attachment__remove")?.getAttribute("aria-label") ?? null,
  removeType: c.querySelector(".ds-attachment__remove")?.getAttribute("type") ?? null,
})));
export const chip_is_labelled = always(() => chips.current.every((c) => c.label.length > 0));
export const remove_button_names_its_file = always(() => chips.current.every((c) => c.removeLabel === null || (c.removeLabel.length > 0 && c.removeType === "button")));
