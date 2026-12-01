import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/radio");
const groups = extract((s: State) => [...s.document.querySelectorAll('.ds-radio[role="radiogroup"]')].map((g) => {
  const inputs = [...g.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  return { checked: inputs.filter((i) => i.checked).length, names: [...new Set(inputs.map((i) => i.name))].length, labelled: !!g.getAttribute("aria-labelledby") || !!g.getAttribute("aria-label") };
}));
export const radio_at_most_one_checked = always(() => groups.current.every((g) => g.checked <= 1));
export const radio_group_shares_name = always(() => groups.current.every((g) => g.names === 1));
export const radio_group_labelled = always(() => groups.current.every((g) => g.labelled));
