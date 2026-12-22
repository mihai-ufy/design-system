import { createMemo, createRenderEffect, createSignal, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { arrowDown, arrowUp, chevronsUpDown } from "@neaguio/design-system-icons/glyphs";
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
  /** Column definitions, in display order. Entries without a non-blank string `id` or a header, and duplicate ids, are dropped. */
  columns: DataTableColumn<T>[];
  /** Row objects; non-object entries are dropped. */
  data: T[];
  /** Stable row id, used for selection. Defaults to the row's index in `data`. A finite number reads as its string form; anything else falls back to the index. */
  getRowId?: (row: T, index: number) => string;
  /** Show a checkbox column for row selection; the header checkbox selects or clears the rows on the current page. Default false. */
  selectable?: boolean;
  /** Selected row ids (controlled); non-string and blank ids are dropped and duplicates keep their first occurrence. */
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
  /** Placeholder and accessible name of the filter. Default "Filter..." (the name is then "Filter rows"). A blank one reads as the default. */
  filterPlaceholder?: string;
  /** Limit filtering to one column id; default searches all columns. An unknown id searches all columns. */
  filterColumn?: string;
  /**
   * Rows per page; omit to show all rows. Page buttons (Pagination) show when there is more than one page. With
   * `pageSizeOptions`, the initial size (default: the first option) until one is picked. Fractions round down; a
   * size below 1 or non-finite reads as no pagination.
   */
  pageSize?: number;
  /**
   * Show a TablePagination footer, even on a single page: a "Rows per page" select with these choices, "Page X of Y"
   * and first/previous/next/last buttons (shadcn style). Only whole sizes of 1 or more count; if none do, the
   * plain footer shows instead.
   */
  pageSizeOptions?: number[];
  /** Called with the new size when the "Rows per page" select changes (with `pageSizeOptions`). */
  onPageSizeChange?: (size: number) => void;
  /** Sort state (controlled). A sort naming an unknown column or a direction other than "asc"/"desc" reads as unsorted. */
  sort?: DataTableSort;
  /** Initial sort when uncontrolled. Default null (unsorted). */
  defaultSort?: DataTableSort;
  /**
   * Called with the new sort when a sortable header is clicked: ascending, then descending, then null; another column
   * starts ascending. Rows without a value (null or undefined) sort last either way.
   */
  onSortChange?: (sort: DataTableSort) => void;
  /** Accessible name of the table and of the scrollable region around it (which is "Scrollable table" without it). A blank one reads as no name. */
  "aria-label"?: string;
  /** Shown in one full-width row when no row matches. Default "No results." A blank string reads as the default. */
  emptyMessage?: JSX.Element;
}

const SORT_GLYPHS = { "arrow-up": arrowUp, "arrow-down": arrowDown, "chevrons-up-down": chevronsUpDown };

/** A usable column: an object with a non-blank string id and a header, an alignment the stylesheet knows, and only boolean flags and function accessors/cells. */
function cleanColumn<T>(c: unknown): DataTableColumn<T> | undefined {
  if (!c || typeof c !== "object") return undefined;
  const r = c as Record<string, unknown>;
  if (typeof r.id !== "string" || !r.id.trim() || r.header === null || r.header === undefined
    || (typeof r.header === "string" && !r.header.trim())) return undefined;
  return {
    id: r.id,
    header: r.header as JSX.Element,
    accessor: typeof r.accessor === "function" ? (r.accessor as DataTableColumn<T>["accessor"]) : undefined,
    cell: typeof r.cell === "function" ? (r.cell as DataTableColumn<T>["cell"]) : undefined,
    sortable: r.sortable === true,
    align: r.align === "center" || r.align === "end" ? r.align : "start",
    wrap: r.wrap === true,
  };
}

/** Columns in display order: a non-array reads as empty, malformed entries are dropped and the first of duplicate ids wins. */
function cleanColumns<T>(raw: unknown): DataTableColumn<T>[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: DataTableColumn<T>[] = [];
  for (const c of raw) {
    const clean = cleanColumn<T>(c);
    if (clean && !seen.has(clean.id)) { seen.add(clean.id); out.push(clean); }
  }
  return out;
}

/** Rows: a non-array reads as empty and non-object entries are dropped, so a null row cannot crash a cell lookup. */
function cleanData<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((r): r is T => !!r && typeof r === "object" && !Array.isArray(r));
}

/** Selected ids: a non-array reads as empty; non-string and blank ids drop out and duplicates keep their first occurrence. */
function cleanIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of raw) if (typeof id === "string" && id.trim() && !seen.has(id)) { seen.add(id); out.push(id); }
  return out;
}

/** A page size as a whole number of 1 or more, or undefined when it is below 1 or non-finite. */
const wholeSize = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) && Math.trunc(v) >= 1 ? Math.trunc(v) : undefined);

/** Rows-per-page choices: only whole sizes of 1 or more, de-duplicated and sorted; undefined when none survive. */
function cleanOptions(raw: unknown): number[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out = [...new Set(raw.map(wholeSize).filter((n): n is number => n !== undefined))].sort((a, b) => a - b);
  return out.length ? out : undefined;
}

/** A sort state naming a known column with a real direction, else unsorted. */
function cleanSort<T>(raw: unknown, cols: DataTableColumn<T>[]): DataTableSort {
  if (!raw || typeof raw !== "object") return null;
  const { id, direction } = raw as { id?: unknown; direction?: unknown };
  return typeof id === "string" && (direction === "asc" || direction === "desc") && cols.some((c) => c.id === id)
    ? { id, direction } : null;
}

/** A non-blank string, else the fallback. */
const namedLabel = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);

/**
 * Table with sortable columns, a text filter, row selection and pagination, built on Table, Pagination and
 * TablePagination. `class` and other div attributes go to the root div.
 */
export function DataTable<T extends Record<string, any>>(props: DataTableProps<T>) {
  const rest = omit(props, "columns", "data", "getRowId", "selectable", "selected", "defaultSelected", "onSelectionChange",
    "filterable", "filterPlaceholder", "filterColumn", "pageSize", "pageSizeOptions", "onPageSizeChange", "sort", "defaultSort", "onSortChange", "aria-label", "emptyMessage", "class");
  const columns = createMemo(() => cleanColumns<T>(props.columns));
  const rowsData = createMemo(() => cleanData<T>(props.data));
  const pageSizeOptions = createMemo(() => cleanOptions(props.pageSizeOptions));
  const [selected, setSelected] = useControllable(() => (props.selected === undefined ? undefined : cleanIds(props.selected)), cleanIds(props.defaultSelected), (ids) => props.onSelectionChange?.(ids));
  const [sort, setSort] = useControllable<DataTableSort>(() => (props.sort === undefined ? undefined : cleanSort(props.sort, columns())), cleanSort(props.defaultSort, columns()), (s) => props.onSortChange?.(s));
  const [filter, setFilter] = createSignal("");
  const [pageRaw, setPage] = createSignal(1);
  const [innerSize, setInnerSize] = createSignal<number | undefined>(undefined);

  const selectable = () => props.selectable === true;
  const filterable = () => props.filterable === true;
  const ariaLabel = () => (typeof props["aria-label"] === "string" && props["aria-label"].trim() ? props["aria-label"] : undefined);
  const filterPlaceholder = () => namedLabel(props.filterPlaceholder, "Filter...");
  const filterLabel = () => (typeof props.filterPlaceholder === "string" && props.filterPlaceholder.trim() ? props.filterPlaceholder : "Filter rows");
  const emptyMessage = () => (typeof props.emptyMessage === "string" && !props.emptyMessage.trim() ? "No results." : props.emptyMessage ?? "No results.");

  const rowId = (r: T, i: number) => {
    if (typeof props.getRowId === "function") {
      const v = props.getRowId(r, i);
      if (typeof v === "string" && v.trim()) return v;
      if (typeof v === "number" && Number.isFinite(v)) return String(v);
    }
    return String(i);
  };
  // Only the values a column can sort, filter and show: anything else an accessor returns reads as no value.
  const value = (c: DataTableColumn<T>, r: T) => {
    const v = typeof c.accessor === "function" ? c.accessor(r) : r[c.id];
    return v === null || v === undefined || typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? v : undefined;
  };

  const rows = createMemo(() => {
    let list = rowsData().map((row, i) => ({ row, id: rowId(row, i) }));
    const q = filter().trim().toLowerCase();
    if (q) {
      // An unknown filterColumn would match no column and empty every search; search all columns instead.
      const cols = typeof props.filterColumn === "string" && columns().some((c) => c.id === props.filterColumn)
        ? columns().filter((c) => c.id === props.filterColumn) : columns();
      list = list.filter(({ row }) => cols.some((c) => String(value(c, row) ?? "").toLowerCase().includes(q)));
    }
    const s = sort();
    const col = s && columns().find((c) => c.id === s.id);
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
  // One sanitised size drives both footers, so TablePagination's "Page X of Y" can never disagree with the rows shown.
  const pageSize = () => wholeSize(innerSize()) ?? wholeSize(props.pageSize) ?? pageSizeOptions()?.[0];
  const pages = () => (pageSize() ? Math.max(1, Math.ceil(rows().length / pageSize()!)) : 1);
  const page = () => Math.min(pageRaw(), pages());
  const visible = () => (pageSize() ? rows().slice((page() - 1) * pageSize()!, page() * pageSize()!) : rows());
  const changePageSize = (n: number) => {
    const size = wholeSize(n);
    if (size === undefined) return;
    setInnerSize(size); props.onPageSizeChange?.(size);
  };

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
  const count = () => (selectable() ? `${selected().length} of ${rows().length} row(s) selected.` : `${rows().length} row(s)`);
  const colCount = () => columns().length + (selectable() ? 1 : 0);

  return (
    <div {...rest} class={["ds-datatable", props.class]}>
      <Show when={filterable()}>
        <TextField
          type="search"
          class="ds-datatable__filter"
          placeholder={filterPlaceholder()}
          aria-label={filterLabel()}
          value={filter()}
          onInput={(e) => { setFilter(e.currentTarget.value); setPage(1); }}
        />
      </Show>
      <Table aria-label={ariaLabel()} hoverable>
        <TableHead>
          <TableRow>
            <Show when={selectable()}>
              <TableHeaderCell class="ds-datatable__select">
                <label class="ds-datatable__check-wrap">
                  <input
                    type="checkbox"
                    class="ds-datatable__check"
                    aria-label="Select all rows"
                    checked={allSelected()}
                    ref={(el: HTMLInputElement) => { allEl = el; }}
                    onChange={toggleAll}
                  />
                </label>
              </TableHeaderCell>
            </Show>
            <For each={columns()}>{(c) => (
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
            <TableRow><TableCell colspan={colCount()} class="ds-datatable__empty">{emptyMessage()}</TableCell></TableRow>
          }>{(item) => (
            <TableRow aria-selected={selectable() ? (selected().includes(item.id) ? "true" : "false") : undefined}>
              <Show when={selectable()}>
                <TableCell class="ds-datatable__select">
                  <label class="ds-datatable__check-wrap">
                    <input
                      type="checkbox"
                      class="ds-datatable__check"
                      aria-label="Select row"
                      checked={selected().includes(item.id)}
                      onChange={() => toggleRow(item.id)}
                    />
                  </label>
                </TableCell>
              </Show>
              <For each={columns()}>{(c) => (
                <TableCell align={c.align} wrap={c.wrap}>{c.cell ? c.cell(item.row) : String(value(c, item.row) ?? "")}</TableCell>
              )}</For>
            </TableRow>
          )}</For>
        </TableBody>
      </Table>
      <Show when={pageSizeOptions()} fallback={
        <div class="ds-datatable__footer">
          <span class="ds-datatable__count" aria-live="polite">{count()}</span>
          <Show when={pageSize() && pages() > 1}>
            <Pagination total={pages()} page={page()} onChange={setPage} />
          </Show>
        </div>
      }>
        <TablePagination class="ds-datatable__footer" count={rows().length} page={page()} onPageChange={setPage}
          pageSize={pageSize()} onPageSizeChange={changePageSize} pageSizeOptions={pageSizeOptions()}>
          <span class="ds-datatable__count">{count()}</span>
        </TablePagination>
      </Show>
    </div>
  );
}
