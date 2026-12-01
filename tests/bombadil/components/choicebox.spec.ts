import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/choicebox");
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-choicebox")].map((g) => ({
  role: g.getAttribute("role"),
  checked: g.querySelectorAll("input:checked").length,
  types: [...g.querySelectorAll("input")].map((i) => (i as HTMLInputElement).type),
  labelledby: g.getAttribute("aria-labelledby"),
  labelExists: g.getAttribute("aria-labelledby") ? !!s.document.getElementById(g.getAttribute("aria-labelledby")!) : true,
})));
export const radiogroup_has_at_most_one_checked = always(() => groups.current.every((g) => g.role !== "radiogroup" || g.checked <= 1));
export const role_matches_input_type = always(() => groups.current.every((g) => g.types.every((t) => (g.role === "radiogroup" ? t === "radio" : t === "checkbox"))));
export const label_reference_resolves = always(() => groups.current.every((g) => g.labelExists));
