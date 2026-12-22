import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/menu", { widths: [1280, 390] });
const menu = extract((s: State) => {
  const trig = [...s.document.querySelectorAll<HTMLElement>(".ds-menu__trigger, [aria-haspopup=menu]")];
  const content = [...s.document.querySelectorAll<HTMLElement>(".ds-menu[role=menu]")];
  return {
    trig: trig.map((t) => ({ expanded: t.getAttribute("aria-expanded"), popup: t.getAttribute("aria-haspopup"),
      classes: String(t.className) })),
    openMenus: content.length,
    items: content.flatMap((c) => [...c.querySelectorAll("[role=menuitem]")].map((i) => (i.textContent ?? "").trim())),
    // The panel is portaled, so it is judged against the viewport, not a host: no sideways scroll inside it.
    sideways: content.map((c) => c.scrollWidth <= c.clientWidth + 1),
  };
});
export const trigger_declares_menu = always(() => menu.current.trig.every((t) => (t.popup === "menu" || t.popup === "true") && (t.expanded === "true" || t.expanded === "false")));
// The panel is portaled in one batch; give its children a second to land, as the other layer properties do.
export const open_menu_has_items = always(eventually(() => menu.current.openMenus === 0 || menu.current.items.length > 0).within(1, "seconds"));
export const open_menu_items_are_named = always(() => menu.current.items.every((text) => text.length > 0));
export const open_menu_no_sideways_scroll = always(() => menu.current.sideways.every(Boolean));
export const at_most_one_menu_open = always(() => menu.current.openMenus <= 1);
// A trigger always draws with one known variant, size and shape: an unknown prop must read as the default.
export const trigger_uses_known_styles = always(() => menu.current.trig.every((t) =>
  ["ds-btn--primary", "ds-btn--secondary", "ds-btn--ghost", "ds-btn--danger"].some((v) => t.classes.includes(v)) &&
  ["ds-btn--sm", "ds-btn--md", "ds-btn--lg"].some((v) => t.classes.includes(v)) &&
  ["ds-btn--square", "ds-btn--pill", "ds-btn--circle"].some((v) => t.classes.includes(v))));
