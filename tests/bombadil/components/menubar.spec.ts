import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/menubar", { widths: [1280, 390] });
const bar = extract((s: State) => ({
  bars: [...s.document.querySelectorAll(".ds-menubar")].map((b) => b.getAttribute("role")),
  triggers: [...s.document.querySelectorAll(".ds-menubar__trigger")].map((t) => ({ exp: t.getAttribute("aria-expanded"), name: (t.textContent ?? "").trim() })),
  menus: [...s.document.querySelectorAll("[role='menu']")].map((m) => !!(m.getAttribute("aria-labelledby") || m.getAttribute("aria-label"))),
  openTriggers: [...s.document.querySelectorAll(".ds-menubar__trigger[aria-expanded='true']")].length,
  checks: [...s.document.querySelectorAll("[role='menuitemcheckbox'],[role='menuitemradio']")].map((i) => i.getAttribute("aria-checked")),
}));
export const bar_role = always(() => bar.current.bars.every((r) => r === "menubar"));
export const triggers_named_and_stateful = always(() => bar.current.triggers.every((t) => t.name.length > 0 && (t.exp === "true" || t.exp === "false")));
export const at_most_one_top_menu_open = always(() => bar.current.openTriggers <= 1);
export const menus_labelled = always(() => bar.current.menus.every(Boolean));
export const checked_items_have_state = always(() => bar.current.checks.every((c) => c === "true" || c === "false"));
const stops = extract((s: State) => ({
  perBar: [...s.document.querySelectorAll(".ds-menubar")].map((b) => [...b.querySelectorAll(".ds-menubar__trigger")].filter((t) => t.getAttribute("tabindex") === "0").length),
  disabledTabStops: [...s.document.querySelectorAll(".ds-menubar__trigger")].filter((t) => t.getAttribute("tabindex") === "0" && t.hasAttribute("data-disabled")).length,
  unnamedItems: [...s.document.querySelectorAll("[data-menu-item]")].filter((i) => !(i.textContent ?? "").trim()).length,
}));
export const exactly_one_tab_stop_per_bar = always(() => stops.current.perBar.length > 0 && stops.current.perBar.every((n) => n === 1));
export const disabled_trigger_is_not_the_tab_stop = always(() => stops.current.disabledTabStops === 0);
export const items_are_named = always(() => stops.current.unnamedItems === 0);
