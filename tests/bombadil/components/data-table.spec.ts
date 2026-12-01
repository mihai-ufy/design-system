import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/data-table");

const tables = extract((s: State) => [...s.document.querySelectorAll(".ds-datatable")].map((root) => {
  const rows = [...root.querySelectorAll("tbody tr")];
  const boxes = rows.map((r) => r.querySelector<HTMLInputElement>("input[type=checkbox]"));
  const all = root.querySelector<HTMLInputElement>("thead input[type=checkbox]");
  return {
    sortedCols: [...root.querySelectorAll("th[aria-sort]")].filter((h) => h.getAttribute("aria-sort") !== "none").length,
    sortable: [...root.querySelectorAll("th[aria-sort]")].every((h) => ["none", "ascending", "descending"].includes(h.getAttribute("aria-sort")!)),
    selectable: !!all,
    rowMismatch: rows.some((r, i) => boxes[i] && r.getAttribute("aria-selected") !== String(boxes[i]!.checked)),
    checkedRows: boxes.filter((b) => b?.checked).length,
    allChecked: all?.checked ?? false,
    rowCount: rows.length,
    count: root.querySelector(".ds-datatable__count")?.textContent ?? "",
  };
}));
export const at_most_one_sorted_column = always(() => tables.current.every((t) => t.sortedCols <= 1 && t.sortable));
export const row_aria_selected_matches_checkbox = always(() => tables.current.every((t) => !t.rowMismatch));
export const select_all_matches_rows = always(() => tables.current.every((t) => !t.selectable || t.rowCount === 0 || t.allChecked === (t.checkedRows === t.rowCount)));
