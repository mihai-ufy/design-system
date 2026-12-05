import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/tree-view", { widths: [1280, 390] });
const trees = extract((s: State) => [...s.document.querySelectorAll(".ds-tree")].map((t) => {
  const items = [...t.querySelectorAll("[role=treeitem]")];
  return {
    named: !!t.getAttribute("aria-label"),
    selected: items.filter((i) => i.getAttribute("aria-selected") === "true").length,
    tabbable: items.filter((i) => i.getAttribute("tabindex") === "0").length,
    expandedHasGroup: items.every((i) => i.getAttribute("aria-expanded") !== "true" || !!i.querySelector(":scope > [role=group]")),
    collapsedNoGroup: items.every((i) => i.getAttribute("aria-expanded") !== "false" || !i.querySelector(":scope > [role=group]")),
  };
}));
export const at_most_one_selected = always(() => trees.current.every((t) => t.selected <= 1));
export const one_tab_stop = always(() => trees.current.every((t) => t.tabbable === 1));
export const expanded_state_matches_group = always(() => trees.current.every((t) => t.expandedHasGroup && t.collapsedNoGroup));
