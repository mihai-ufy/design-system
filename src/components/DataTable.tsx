import { createMemo, createRenderEffect, createSignal, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { arrowDown, arrowUp, chevronsUpDown } from "../icons/glyphs";
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from "./Table";
import { Pagination } from "./Pagination";
import { TablePagination } from "./TablePagination";
import { TextField } from "./TextField";
import { useControllable } from "./useControllable";
import "./DataTable.css";

export interface DataTableColumn<T> {
  /** Unique column id: the key into the row when there is no `accessor`, and the id in the sort state. */
  id: string;
  /** Header cell content; inside the sort button when the column is sortable. */
  header: JSX.Element;
  /** Value used for sorting and filtering, and the cell's text when there is no `cell`. Defaults to `row[id]`. */
  accessor?: (row: T) => string | number | boolean | null | undefined;
  /** Custom cell renderer. Sorting and filtering still read `accessor` (or `row[id]`), not what this renders. */
  cell?: (row: T) => JSX.Element;
  /** Make the header a button that sorts ascending, then descending, then unsorted. Default false. */
  sortable?: boolean;
  /** Alignment of the header and the cells. Default "start". */
  align?: "start" | "center" | "end";
  /** Let the text in this column wrap onto several lines (cells stay on one line by default). */
  wrap?: boolean;
}

/** The sorted column and direction; `null` when unsorted. */
export type DataTableSort = { id: string; direction: "asc" | "desc" } | null;

export interface DataTableProps<T> extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "onSelectionChange"> {
  /** Column definitions, in display order. */
  columns: DataTableColumn<T>[];
  /** Row objects. */
  data: T[];
  /** Stable row id, used for selection. Defaults to the row's index in `data`. */
  getRowId?: (row: T, index: number) => string;
  /** Show a checkbox column for row selection; the header checkbox selects or clears the rows on the current page. Default false. */
  selectable?: boolean;
  /** Selected row ids (controlled). */
  selected?: string[];
  /** Initially selected row ids when uncontrolled. Default []. */
  defaultSelected?: string[];
  /** Called with the selected ids when a checkbox changes them. */
  onSelectionChange?: (ids: string[]) => void;
  /**
   * Show a text filter input above the table. It keeps the rows where any column's `accessor` value (or `row[id]`)
   * contains the text, ignoring case; typing goes back to page 1. Default false.
   */
  filterable?: boolean;
  /** Placeholder and accessible name of the filter. Default "Filter..." (the name is then "Filter rows"). */
  filterPlaceholder?: string;
  /** Limit filtering to one column id; default searches all columns. */
  filterColumn?: string;
  /**
   * Rows per page; omit to show all rows. Page buttons (Pagination) show when there is more than one page. With
   * `pageSizeOptions`, the initial size (default: the first option) until one is picked.
   */
  pageSize?: number;
  /**
   * Show a TablePagination footer, even on a single page: a "Rows per page" select with these choices, "Page X of Y"
   * and first/previous/next/last buttons (shadcn style).
   */
  pageSizeOptions?: number[];
  /** Called with the new size when the "Rows per page" select changes (with `pageSizeOptions`). */
  onPageSizeChange?: (size: number) => void;
  /** Sort state (controlled). */
  sort?: DataTableSort;
  /** Initial sort when uncontrolled. Default null (unsorted). */
  defaultSort?: DataTableSort;
  /**
   * Called with the new sort when a sortable header is clicked: ascending, then descending, then null; another column
   * starts ascending. Rows without a value (null or undefined) sort last either way.
   */
  onSortChange?: (sort: DataTableSort) => void;
  /** Accessible name of the table and of the scrollable region around it (which is "Scrollable table" without it). */
  "aria-label"?: string;
  /** Shown in one full-width row when no row matches. Default "No results." */
  emptyMessage?: JSX.Element;
}

const SORT_GLYPHS = { "arrow-up": arrowUp, "arrow-down": arrowDown, "chevrons-up-down": chevronsUpDown };

/**
 * Table with sortable columns, a text filter, row selection and pagination, built on Table, Pagination and
 * TablePagination. `class` and other div attributes go to the root div.
 */
export function DataTable<T extends Record<string, any>>(props: DataTableProps<T>) {
  const rest = omit(props, "columns", "data", "getRowId", "selectable", "selected", "defaultSelected", "onSelectionChange",
    "filterable", "filterPlaceholder", "filterColumn", "pageSize", "pageSizeOptions", "onPageSizeChange", "sort", "defaultSort", "onSortChange", "aria-label", "emptyMessage", "class");
  const [selected, setSelected] = useControllable(() => props.selected, props.defaultSelected ?? [], (ids) => props.onSelectionChange?.(ids));
  const [sort, setSort] = useControllable<DataTableSort>(() => props.sort, props.defaultSort ?? null, (s) => props.onSortChange?.(s));
  const [filter, setFilter] = createSignal("");
  const [pageRaw, setPage] = createSignal(1);
  const [innerSize, setInnerSize] = createSignal<number | undefined>(undefined);

  const rowId = (r: T, i: number) => (props.getRowId ? props.getRowId(r, i) : String(i));
  const value = (c: DataTableColumn<T>, r: T) => (c.accessor ? c.accessor(r) : r[c.id]);

  const rows = createMemo(() => {
    let list = props.data.map((row, i) => ({ row, id: rowId(row, i) }));
    const q = filter().trim().toLowerCase();
    if (q) {
      const cols = props.columns.filter((c) => !props.filterColumn || c.id === props.filterColumn);
      list = list.filter(({ row }) => cols.some((c) => String(value(c, row) ?? "").toLowerCase().includes(q)));
    }
    const s = sort();
    const col = s && props.columns.find((c) => c.id === s.id);
    if (s && col) {
      const dir = s.direction === "asc" ? 1 : -1;
      list = [...list].sort((a, b) => {
        const x = value(col, a.row), y = value(col, b.row);
        if (x == null) return y == null ? 0 : 1;
        if (y == null) return -1;
        const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return r * dir;
      });
    }
    return list;
  });
  const pageSize = () => innerSize() ?? props.pageSize ?? props.pageSizeOptions?.[0];
  const pages = () => (pageSize() ? Math.max(1, Math.ceil(rows().length / pageSize()!)) : 1);
  const page = () => Math.min(pageRaw(), pages());
  const visible = () => (pageSize() ? rows().slice((page() - 1) * pageSize()!, page() * pageSize()!) : rows());
  const changePageSize = (n: number) => { setInnerSize(n); props.onPageSizeChange?.(n); };

  const toggleRow = (id: string) => setSelected(selected().includes(id) ? selected().filter((x) => x !== id) : [...selected(), id]);
  const pageIds = () => visible().map((r) => r.id);
  const allSelected = () => pageIds().length > 0 && pageIds().every((id) => selected().includes(id));
  const someSelected = () => pageIds().some((id) => selected().includes(id));
  const toggleAll = () => setSelected(allSelected()
    ? selected().filter((id) => !pageIds().includes(id))
    : [...new Set([...selected(), ...pageIds()])]);

  let allEl: HTMLInputElement | undefined;
  createRenderEffect(() => someSelected() && !allSelected(), (v) => { if (allEl) allEl.indeterminate = v; });

  const toggleSort = (id: string) => {
    const s = sort();
    setSort(!s || s.id !== id ? { id, direction: "asc" } : s.direction === "asc" ? { id, direction: "desc" } : null);
  };
  const sortIcon = (c: DataTableColumn<T>) => {
    const s = sort();
    return s?.id === c.id ? (s.direction === "asc" ? "arrow-up" : "arrow-down") : "chevrons-up-down";
  };
  const ariaSort = (c: DataTableColumn<T>) => {
    const s = sort();
    return c.sortable ? (s?.id === c.id ? (s.direction === "asc" ? "ascending" : "descending") : "none") : undefined;
  };
  const count = () => (props.selectable ? `${selected().length} of ${rows().length} row(s) selected.` : `${rows().length} row(s)`);
  const colCount = () => props.columns.length + (props.selectable ? 1 : 0);

  return (
    <div {...rest} class={["ds-datatable", props.class]}>
      <Show when={props.filterable}>
        <TextField
          type="search"
          class="ds-datatable__filter"
          placeholder={props.filterPlaceholder ?? "Filter..."}
          aria-label={props.filterPlaceholder ?? "Filter rows"}
          value={filter()}
          onInput={(e) => { setFilter(e.currentTarget.value); setPage(1); }}
        />
      </Show>
      <Table aria-label={props["aria-label"]} hoverable>
        <TableHead>
          <TableRow>
            <Show when={props.selectable}>
              <TableHeaderCell class="ds-datatable__select">
                <input
                  type="checkbox"
                  class="ds-datatable__check"
                  aria-label="Select all rows"
                  checked={allSelected()}
                  ref={(el: HTMLInputElement) => { allEl = el; }}
                  onChange={toggleAll}
                />
              </TableHeaderCell>
            </Show>
            <For each={props.columns}>{(c) => (
              <TableHeaderCell align={c.align} wrap={c.wrap} aria-sort={ariaSort(c)}>
                {c.sortable ? (
                  <button type="button" class="ds-datatable__sort" onClick={() => toggleSort(c.id)}>
                    {c.header}
                    <span class="ds-datatable__sort-icon" aria-hidden="true"><Icon name={sortIcon(c)} fallback={SORT_GLYPHS[sortIcon(c)]} size="xs" /></span>
                  </button>
                ) : c.header}
              </TableHeaderCell>
            )}</For>
          </TableRow>
        </TableHead>
        <TableBody>
          <For each={visible()} fallback={
            <TableRow><TableCell colspan={colCount()} class="ds-datatable__empty">{props.emptyMessage ?? "No results."}</TableCell></TableRow>
          }>{(item) => (
            <TableRow aria-selected={props.selectable ? (selected().includes(item.id) ? "true" : "false") : undefined}>
              <Show when={props.selectable}>
                <TableCell class="ds-datatable__select">
                  <input
                    type="checkbox"
                    class="ds-datatable__check"
                    aria-label="Select row"
                    checked={selected().includes(item.id)}
                    onChange={() => toggleRow(item.id)}
                  />
                </TableCell>
              </Show>
              <For each={props.columns}>{(c) => (
                <TableCell align={c.align} wrap={c.wrap}>{c.cell ? c.cell(item.row) : String(value(c, item.row) ?? "")}</TableCell>
              )}</For>
            </TableRow>
          )}</For>
        </TableBody>
      </Table>
      <Show when={props.pageSizeOptions} fallback={
        <div class="ds-datatable__footer">
          <span class="ds-datatable__count" aria-live="polite">{count()}</span>
          <Show when={pageSize() && pages() > 1}>
            <Pagination total={pages()} page={page()} onChange={setPage} />
          </Show>
        </div>
      }>
        <TablePagination class="ds-datatable__footer" count={rows().length} page={page()} onPageChange={setPage}
          pageSize={pageSize()} onPageSizeChange={changePageSize} pageSizeOptions={props.pageSizeOptions}>
          <span class="ds-datatable__count">{count()}</span>
        </TablePagination>
      </Show>
    </div>
  );
}
