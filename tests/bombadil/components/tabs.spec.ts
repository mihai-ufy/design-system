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
    const root = l.parentElement as HTMLElement | null;
    return {
      // Only classes with a stylesheet, one variant and one size, and a known orientation.
      knownStyle: !!root && ["underline", "secondary"].filter((v) => root.classList.contains(`ds-tabs--${v}`)).length === 1
        && ["sm", "md", "lg"].filter((v) => root.classList.contains(`ds-tabs--${v}`)).length === 1
        && ["horizontal", "vertical"].includes(l.getAttribute("data-orientation") ?? ""),
      // Duplicate values would draw duplicate ids, so no two tabs share one.
      uniqueIds: new Set(tabs.map((t) => t.id)).size === tabs.length && tabs.every((t) => t.id),
      labelsNonBlank: tabs.every((t) => t.textContent.trim().length > 0),
      ariaLabelNonBlank: (() => { const a = l.getAttribute("aria-label"); return a === null || a.trim().length > 0; })(),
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
      // The root never overflows: a strip wider than its container scrolls inside the list.
      rootOverflow: (l.parentElement?.scrollWidth ?? 0) - (l.parentElement?.clientWidth ?? 0),
      // The indicator vars match the selected tab's layout position (not its animated rect):
      // a stale offset (e.g. after a dir flip) is caught even mid-transition.
      indicatorAligned: (() => {
        const ind = l.querySelector(".ds-tabs__indicator") as HTMLElement | null;
        const t = selected[0];
        if (!ind || !t) return true;
        const vertical = l.getAttribute("data-orientation") === "vertical";
        const rtl = getComputedStyle(l).direction === "rtl";
        const size = Number.parseFloat(ind.style.getPropertyValue("--ds-tabs-indicator-size"));
        const offset = Number.parseFloat(ind.style.getPropertyValue("--ds-tabs-indicator-offset"));
        const expSize = vertical ? t.offsetHeight : t.offsetWidth;
        const expOffset = vertical ? t.offsetTop : rtl ? -(l.offsetWidth - t.offsetWidth - t.offsetLeft) : t.offsetLeft;
        return size === expSize && offset === expOffset;
      })(),
      // A tab reached by keyboard is inside the strip's view (its start edge at least), not off its end.
      focusedVisible: (() => {
        const a = s.document.activeElement as HTMLElement | null;
        if (!a || a.getAttribute("role") !== "tab" || !l.contains(a)) return true;
        const lr = l.getBoundingClientRect(), ar = a.getBoundingClientRect();
        return getComputedStyle(l).direction === "rtl" ? ar.right <= lr.right + 1 : ar.left >= lr.left - 1;
      })(),
    };
  }));
export const one_selected_tab = always(() => lists.current.every((l) => l.n === 0 || l.selected === 1));
export const known_style_and_orientation = always(() => lists.current.every((l) => l.knownStyle));
export const unique_tab_ids = always(() => lists.current.every((l) => l.uniqueIds));
export const nonblank_tab_labels = always(() => lists.current.every((l) => l.labelsNonBlank && l.ariaLabelNonBlank));
export const tabs_panels_linked = always(() => lists.current.every((l) => l.linked));
export const selected_panel_visible = always(() => lists.current.every((l) => l.strip || l.selected === 0 || l.visiblePanels === 1));
export const roving_tabindex = always(() => lists.current.every((l) => l.n === 0 || l.tabbable <= 1));
export const inactive_panels_hidden = always(() => lists.current.every((l) => l.inactiveHidden));
export const root_never_overflows = always(() => lists.current.every((l) => l.rootOverflow <= 1));
export const indicator_on_selected_tab = always(() => lists.current.every((l) => l.indicatorAligned));
export const focused_tab_in_view = always(() => lists.current.every((l) => l.focusedVisible));
