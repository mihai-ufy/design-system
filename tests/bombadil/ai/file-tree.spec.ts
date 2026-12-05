import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/file-tree");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/file-tree", { widths: [1280, 390] });
const tree = extract((s: State) => {
  const items = [...s.document.querySelectorAll<HTMLElement>(".ds-filetree [role=treeitem]")];
  return {
    n: items.length,
    tabbable: items.filter((i) => i.tabIndex === 0).length,
    selected: items.filter((i) => i.getAttribute("aria-selected") === "true").length,
    badAria: items.filter((i) => {
      const folder = i.hasAttribute("aria-expanded");
      return folder ? i.hasAttribute("aria-selected") : !["true", "false"].includes(i.getAttribute("aria-selected") ?? "");
    }).length,
    badLevel: items.filter((i) => !(Number(i.getAttribute("aria-level")) >= 1) || Number(i.getAttribute("aria-posinset")) > Number(i.getAttribute("aria-setsize"))).length,
    selClass: items.filter((i) => i.classList.contains("ds-filetree__item--selected")).length,
  };
});
export const tree_is_reachable_by_tab = always(() => tree.current.n === 0 || tree.current.tabbable >= 1);
export const aria_selected_only_on_files = always(() => tree.current.badAria === 0);
export const levels_and_positions_valid = always(() => tree.current.badLevel === 0);
export const selected_class_matches_aria = always(() => tree.current.selClass === tree.current.selected);

// Roving tabindex, per tree: one Tab stop (also after collapsing the folder that held it), and it follows focus.
const trees = extract((s: State) => [...s.document.querySelectorAll(".ds-filetree")].map((t) => {
  const items = [...t.querySelectorAll<HTMLElement>("[role=treeitem]")].filter((i) => i.checkVisibility());
  const a = s.document.activeElement as HTMLElement | null;
  return { n: items.length, stops: items.filter((i) => i.tabIndex === 0).length, focusedIsStop: !a || !items.includes(a) || a.tabIndex === 0 };
}));
export const one_tab_stop_per_tree = always(eventually(() => trees.current.every((t) => t.n === 0 || t.stops === 1)).within(1, "seconds"));
export const focused_item_is_the_tab_stop = always(eventually(() => trees.current.every((t) => t.focusedIsStop)).within(1, "seconds"));
