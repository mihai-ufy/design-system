import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/attachment", { widths: [1280, 390] });
const chips = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment")].map((c) => ({
  label: (c.getAttribute("aria-label") ?? "").trim(), name: (c.querySelector(".ds-attachment__name")?.textContent ?? "").trim(),
  removeLabel: c.querySelector(".ds-attachment__remove")?.getAttribute("aria-label") ?? null,
  removeType: c.querySelector(".ds-attachment__remove")?.getAttribute("type") ?? null,
})));
export const chip_is_labelled = always(() => chips.current.every((c) => c.label.length > 0));
// No demo here sets removeLabel, so every remove button says "Remove <name>".
export const remove_button_names_its_file = always(() => chips.current.every((c) => c.removeLabel === null || (c.removeLabel.includes(c.name) && c.removeType === "button")));
