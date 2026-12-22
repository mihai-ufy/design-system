import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/choicebox", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-choicebox")].map((g) => ({
  role: g.getAttribute("role"),
  checked: g.querySelectorAll("input:checked").length,
  inputs: g.querySelectorAll("input").length,
  values: [...g.querySelectorAll<HTMLInputElement>("input")].map((i) => i.value),
  types: [...g.querySelectorAll("input")].map((i) => (i as HTMLInputElement).type),
  labelledby: g.getAttribute("aria-labelledby"),
  labelExists: g.getAttribute("aria-labelledby") ? !!s.document.getElementById(g.getAttribute("aria-labelledby")!) : true,
})));
const items = extract((s: State) => [...s.document.querySelectorAll(".ds-choicebox__item")].map((el) => {
  const mark = el.querySelector(".ds-choicebox__mark")!.getBoundingClientRect();
  const item = el.getBoundingClientRect();
  return { overflow: el.scrollWidth - el.clientWidth, markInside: mark.right <= item.right + 1 && mark.left >= item.left - 1,
    // The mark is a declared 16px box; the card is border-box, so padding sits inside its track.
    markSize: [Math.round(mark.width), Math.round(mark.height)], borderBox: getComputedStyle(el).boxSizing === "border-box" };
}));
// A long unbreakable word (the URL demo) breaks inside the card instead of pushing the mark off it.
export const long_words_fit = always(() => items.current.every((i) => i.overflow <= 1 && i.markInside));
export const radiogroup_has_at_most_one_checked = always(() => groups.current.every((g) => g.role !== "radiogroup" || g.checked <= 1));
export const role_matches_input_type = always(() => groups.current.every((g) => g.types.every((t) => (g.role === "radiogroup" ? t === "radio" : t === "checkbox"))));
export const label_reference_resolves = always(() => groups.current.every((g) => g.labelExists));
// Degenerate options are cleaned before rendering: a group that drew would have a card, and no two cards share a value.
export const every_group_has_a_card_with_unique_values = always(() => groups.current.every((g) => g.inputs > 0 && new Set(g.values).size === g.values.length));
export const marks_are_the_declared_box = always(() => items.current.every((i) => i.markSize[0] === 16 && i.markSize[1] === 16 && i.borderBox));
