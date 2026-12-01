import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/file-tree");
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
    focusInside: items.some((i) => i === s.document.activeElement),
    paths: items.map((i) => i.dataset.path),
  };
});
export const tree_is_reachable_by_tab = always(() => tree.current.n === 0 || tree.current.tabbable >= 1);
export const aria_selected_only_on_files = always(() => tree.current.badAria === 0);
export const levels_and_positions_valid = always(() => tree.current.badLevel === 0);
export const selected_class_matches_aria = always(() => tree.current.selClass === tree.current.selected);
