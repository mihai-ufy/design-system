import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/command-menu", { widths: [1280, 390] });
const menu = extract((s: State) => {
  const input = s.document.querySelector("input.ds-cmd__input") as HTMLInputElement | null;
  const dlg = s.document.querySelector("[role=dialog].ds-cmd");
  const ad = input?.getAttribute("aria-activedescendant") ?? null;
  const opts = [...s.document.querySelectorAll(".ds-cmd [role=option]")];
  return {
    open: !!dlg,
    hasInput: !!input,
    named: !!dlg?.getAttribute("aria-label"),
    adOk: ad === null || !!s.document.getElementById(ad),
    selectedCount: opts.filter((o) => o.getAttribute("aria-selected") === "true").length,
    optCount: opts.length,
    activeCount: opts.filter((o) => o.hasAttribute("data-active")).length,
    empty: !!s.document.querySelector(".ds-cmd__empty"),
  };
});
export const open_menu_has_label_and_input = always(() => !menu.current.open || (menu.current.named && menu.current.hasInput));
export const activedescendant_resolves = always(() => menu.current.adOk);
export const exactly_one_active_option_when_results = always(() => !menu.current.open || menu.current.optCount === 0 || (menu.current.selectedCount === 1 && menu.current.activeCount === 1));
export const empty_message_iff_no_options = always(() => !menu.current.open || menu.current.empty === (menu.current.optCount === 0));

const fit = extract((s: State) => {
  const panel = s.document.querySelector(".ds-cmd");
  const vw = s.document.documentElement.clientWidth;
  return {
    panelInside: !panel || (() => { const r = panel.getBoundingClientRect(); return r.left >= -1 && r.right <= vw + 1 && r.width <= vw + 1; })(),
    // An unbreakable label must break inside its option, not push the option past the panel.
    optionsFit: [...s.document.querySelectorAll(".ds-cmd [role=option]")].every((o) => (o as HTMLElement).scrollWidth <= (o as HTMLElement).clientWidth + 1),
    shortcutsInside: [...s.document.querySelectorAll(".ds-cmd .ds-menu__shortcut")].every((k) => {
      const kr = k.getBoundingClientRect(), pr = panel?.getBoundingClientRect();
      return !pr || (kr.left >= pr.left - 1 && kr.right <= pr.right + 1);
    }),
  };
});
export const panel_stays_inside_viewport = always(() => fit.current.panelInside);
export const options_fit_inside_panel = always(() => fit.current.optionsFit);
export const shortcuts_stay_inside_panel = always(() => fit.current.shortcutsInside);
