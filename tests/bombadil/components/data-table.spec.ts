import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/data-table", { widths: [1280, 390] });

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

// The rows are in the order the sorted column's header announces: its cells read ascending or descending (as numbers
// when they all are, "$1,250.00" included; else as text with numbers in it compared numerically). Empty cells are
// skipped, not checked.
const order = extract((s: State) => [...s.document.querySelectorAll(".ds-datatable")].map((root) => {
  const ths = [...root.querySelectorAll("thead th")];
  const i = ths.findIndex((h) => ["ascending", "descending"].includes(h.getAttribute("aria-sort") ?? ""));
  if (i < 0) return "";
  const dir = ths[i].getAttribute("aria-sort") === "ascending" ? 1 : -1;
  const cells = [...root.querySelectorAll("tbody tr")].map((r) => (r.children[i]?.textContent ?? "").trim()).filter(Boolean);
  const num = cells.every((c) => /^[^\d-]*-?[\d,]*\.?\d+[^\d]*$/.test(c));
  const cmp = (a: string, b: string) => (num ? Number(a.replace(/[^\d.-]/g, "")) - Number(b.replace(/[^\d.-]/g, "")) : a.localeCompare(b, undefined, { numeric: true }));
  for (let k = 1; k < cells.length; k++) if (cmp(cells[k - 1], cells[k]) * dir > 0) return `${(ths[i].textContent ?? "").trim()} ${dir > 0 ? "ascending" : "descending"}, but "${cells[k - 1]}" comes before "${cells[k]}"`;
  return "";
}).filter(Boolean));
export const rows_follow_the_sorted_column = always(() => order.current.length === 0);

// The root never sticks out of its host (the table scrolls inside its region, the filter caps at 320px), and a
// selection checkbox draws a 24px hit area on its 16px box.
const fit = extract((s: State) => [...s.document.querySelectorAll(".ds-datatable")].map((root) => {
  const check = root.querySelector<HTMLInputElement>("input[type=checkbox]");
  const r = check?.closest(".ds-datatable__check-wrap")?.getBoundingClientRect();
  return root.scrollWidth <= root.clientWidth + 1 && (!r || (r.width >= 24 && r.height >= 24));
}));
export const table_fits_its_host_with_24px_checkboxes = always(() => fit.current.every(Boolean));

// With pageSizeOptions, the footer pages by the chosen size: a non-last page shows exactly that many rows.
const paged = extract((s: State) => [...s.document.querySelectorAll(".ds-datatable")].map((root) => {
  const status = root.querySelector(".ds-table-pagination__status")?.textContent ?? "";
  const m = status.match(/Page (\d+) of (\d+)/);
  if (!m) return true;
  const size = Number(root.querySelector<HTMLSelectElement>("select")?.value);
  return !size || Number(m[1]) === Number(m[2]) || root.querySelectorAll("tbody tr").length === size;
}));
export const pagination_status_matches_the_chosen_page_size = always(() => paged.current.every(Boolean));
