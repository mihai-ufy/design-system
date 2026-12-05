import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/tabs", { widths: [1280, 390] });

const lists = extract((s: State) =>
  [...s.document.querySelectorAll('[role="tablist"]')].map((l) => {
    const tabs = [...l.querySelectorAll('[role="tab"]')] as HTMLElement[];
    const enabled = tabs.filter((t) => !(t as HTMLButtonElement).disabled);
    const selected = tabs.filter((t) => t.getAttribute("aria-selected") === "true");
    // a tab strip without content renders no panels at all; then there is nothing to link or show
    const strip = !l.parentElement?.querySelector('[role="tabpanel"]');
    return {
      strip,
      n: tabs.length,
      selected: selected.length,
      // the selected tab points at a panel labelled by it
      linked: strip || selected.every((t) => {
        const id = t.getAttribute("aria-controls");
        const p = id ? s.document.getElementById(id) : null;
        return !!p && p.getAttribute("aria-labelledby") === t.id;
      }),
      // roving tabindex: only the selected tab is tabbable
      tabbable: enabled.filter((t) => t.tabIndex === 0).length,
      // inactive panels are visually hidden (and so unfocusable)
      inactiveHidden: tabs.filter((t) => t.getAttribute("aria-selected") !== "true").every((t) => {
        const p = s.document.getElementById(t.getAttribute("aria-controls") ?? "");
        return !p || getComputedStyle(p).visibility === "hidden";
      }),
      visiblePanels: selected.filter((t) => {
        const p = s.document.getElementById(t.getAttribute("aria-controls") ?? "");
        return !!p && !p.hidden;
      }).length,
    };
  }));
export const one_selected_tab = always(() => lists.current.every((l) => l.n === 0 || l.selected === 1));
export const tabs_panels_linked = always(() => lists.current.every((l) => l.linked));
export const selected_panel_visible = always(() => lists.current.every((l) => l.strip || l.selected === 0 || l.visiblePanels === 1));
export const roving_tabindex = always(() => lists.current.every((l) => l.n === 0 || l.tabbable <= 1));
export const inactive_panels_hidden = always(() => lists.current.every((l) => l.inactiveHidden));
