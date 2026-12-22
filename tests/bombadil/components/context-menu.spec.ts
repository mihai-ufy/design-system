import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/context-menu", { widths: [1280, 390] });
const menus = extract((s: State) => [...s.document.querySelectorAll(".ds-menu[role=menu]")].map((m) => ({
  items: [...m.querySelectorAll("[role=menuitem]")].map((i) => (i.textContent ?? "").trim().length > 0),
  disabledOk: [...m.querySelectorAll("[role=menuitem]")].every((i) => i.getAttribute("aria-disabled") === null || i.hasAttribute("data-disabled")),
})));
export const at_most_one_menu_open = always(() => menus.current.length <= 1);
export const menu_items_have_names = always(() => menus.current.every((m) => m.items.every(Boolean)));
export const disabled_state_consistent = always(() => menus.current.every((m) => m.disabledOk));
const triggers = extract((s: State) => [...s.document.querySelectorAll(".ds-context-menu__trigger")].map((e) => {
  const r = e.getBoundingClientRect(), p = e.parentElement?.getBoundingClientRect();
  return { noInnerScroll: e.scrollWidth <= e.clientWidth + 1, fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1) };
}));
export const trigger_fits_host = always(() => triggers.current.every((t) => t.noInnerScroll && t.fitsParent));
