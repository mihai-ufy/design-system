import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/context-menu");
const menus = extract((s: State) => [...s.document.querySelectorAll(".ds-menu[role=menu]")].map((m) => ({
  items: [...m.querySelectorAll("[role=menuitem]")].map((i) => (i.textContent ?? "").trim().length > 0),
  disabledOk: [...m.querySelectorAll("[role=menuitem]")].every((i) => i.getAttribute("aria-disabled") === null || i.hasAttribute("data-disabled")),
})));
export const at_most_one_menu_open = always(() => menus.current.length <= 1);
export const menu_items_have_names = always(() => menus.current.every((m) => m.items.every(Boolean)));
export const disabled_state_consistent = always(() => menus.current.every((m) => m.disabledOk));
