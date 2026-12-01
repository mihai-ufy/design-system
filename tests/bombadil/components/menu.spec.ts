import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/menu");
const menu = extract((s: State) => {
  const trig = [...s.document.querySelectorAll<HTMLElement>(".ds-menu__trigger, [aria-haspopup=menu]")];
  const content = [...s.document.querySelectorAll<HTMLElement>(".ds-menu[role=menu]")];
  return {
    trig: trig.map((t) => ({ expanded: t.getAttribute("aria-expanded"), popup: t.getAttribute("aria-haspopup") })),
    openMenus: content.length,
    items: content.flatMap((c) => [...c.querySelectorAll("[role=menuitem]")].map((i) => (i.textContent ?? "").trim())),
    ids: [...s.document.querySelectorAll("[id]")].map((e) => e.id),
  };
});
export const trigger_declares_menu = always(() => menu.current.trig.every((t) => (t.popup === "menu" || t.popup === "true") && (t.expanded === "true" || t.expanded === "false")));
export const open_menu_has_items = always(() => menu.current.openMenus === 0 || menu.current.items.length > 0);
export const at_most_one_menu_open = always(() => menu.current.openMenus <= 1);
export const no_duplicate_ids = always(() => new Set(menu.current.ids).size === menu.current.ids.length);
