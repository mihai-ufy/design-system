import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/menu", { widths: [1280, 390] });
const menu = extract((s: State) => {
  const trig = [...s.document.querySelectorAll<HTMLElement>(".ds-menu__trigger, [aria-haspopup=menu]")];
  const content = [...s.document.querySelectorAll<HTMLElement>(".ds-menu[role=menu]")];
  return {
    trig: trig.map((t) => ({ expanded: t.getAttribute("aria-expanded"), popup: t.getAttribute("aria-haspopup") })),
    openMenus: content.length,
    items: content.flatMap((c) => [...c.querySelectorAll("[role=menuitem]")].map((i) => (i.textContent ?? "").trim())),
  };
});
export const trigger_declares_menu = always(() => menu.current.trig.every((t) => (t.popup === "menu" || t.popup === "true") && (t.expanded === "true" || t.expanded === "false")));
export const open_menu_has_items = always(() => menu.current.openMenus === 0 || menu.current.items.length > 0);
export const at_most_one_menu_open = always(() => menu.current.openMenus <= 1);
