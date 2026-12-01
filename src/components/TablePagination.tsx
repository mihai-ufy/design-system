import "./TablePagination.css";
import { createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

export interface TablePaginationProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Total number of rows across all pages. */
  count: number;
  /** Current page, 1-based (controlled). */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Rows per page (controlled). */
  pageSize?: number;
  /** Initial rows per page. Defaults to the first `pageSizeOptions` entry. */
  defaultPageSize?: number;
  onPageSizeChange?: (size: number) => void;
  /** Choices for the "Rows per page" select. Pass `[]` to hide the select. */
  pageSizeOptions?: number[];
  /** Content on the start side (e.g. a selection summary). Defaults to "Showing 1–10 of 57". */
  children?: JSX.Element;
}

const DEFAULT_SIZES = [10, 20, 30, 40, 50];

/** SVG chevrons (not glyphs: those are bidi-mirrored, so a CSS flip would double-mirror them). */
const Icon = (p: { d: string }) => (
  <svg class="ds-table-pagination__icon" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);
const FIRST = "M11.5 4 7.5 8l4 4M5 4v8";
const PREV = "M10 4 6 8l4 4";
const NEXT = "M6 4l4 4-4 4";
const LAST = "M4.5 4l4 4-4 4M11 4v8";

/** Table footer pagination: rows-per-page select, "Page X of Y" and first/previous/next/last buttons. */
export function TablePagination(props: TablePaginationProps) {
  const rest = omit(props, "count", "page", "defaultPage", "onPageChange", "pageSize", "defaultPageSize", "onPageSizeChange", "pageSizeOptions", "children", "class");
  const options = () => props.pageSizeOptions ?? DEFAULT_SIZES;
  const [size, setSize] = useControllable(() => props.pageSize, props.defaultPageSize ?? options()[0] ?? 10, props.onPageSizeChange);
  const [rawPage, setPage] = useControllable(() => props.page, props.defaultPage ?? 1, props.onPageChange);
  const pages = () => Math.max(1, Math.ceil(Math.max(props.count, 0) / Math.max(size(), 1)));
  const page = () => Math.min(Math.max(rawPage(), 1), pages());
  const go = (p: number) => { if (p >= 1 && p <= pages() && p !== page()) setPage(p); };
  const from = () => (props.count > 0 ? (page() - 1) * size() + 1 : 0);
  const to = () => Math.min(page() * size(), Math.max(props.count, 0));
  const sizes = () => [...new Set([...options(), size()])].sort((a, b) => a - b);
  const changeSize = (next: number) => {
    // Keep the first visible row on screen, like TanStack Table's setPageSize.
    const first = (page() - 1) * size();
    setSize(next);
    const p = Math.floor(first / next) + 1;
    if (p !== page()) setPage(p);
  };
  const selectId = createUniqueId();

  return (
    <div {...rest} class={["ds-table-pagination", props.class]}>
      <div class="ds-table-pagination__summary" aria-live="polite">
        {props.children ?? `Showing ${from()}–${to()} of ${Math.max(props.count, 0)}`}
      </div>
      <div class="ds-table-pagination__controls">
        <Show when={options().length > 0}>
          <div class="ds-table-pagination__size">
            <label for={selectId}>Rows per page</label>
            <span class="ds-table-pagination__select-wrap">
              <select id={selectId} class="ds-table-pagination__select" value={String(size())}
                onChange={(e) => changeSize(Number(e.currentTarget.value))}>
                <For each={sizes()}>{(n) => <option value={String(n)} selected={n === size()}>{n}</option>}</For>
              </select>
              <Icon d="m4 6 4 4 4-4" />
            </span>
          </div>
        </Show>
        <span class="ds-table-pagination__status">Page {page()} of {pages()}</span>
        <nav class="ds-table-pagination__nav" aria-label="Pagination">
          <button type="button" class="ds-table-pagination__btn ds-table-pagination__btn--edge" aria-label="First page" disabled={page() <= 1} onClick={() => go(1)}><Icon d={FIRST} /></button>
          <button type="button" class="ds-table-pagination__btn" aria-label="Previous page" disabled={page() <= 1} onClick={() => go(page() - 1)}><Icon d={PREV} /></button>
          <button type="button" class="ds-table-pagination__btn" aria-label="Next page" disabled={page() >= pages()} onClick={() => go(page() + 1)}><Icon d={NEXT} /></button>
          <button type="button" class="ds-table-pagination__btn ds-table-pagination__btn--edge" aria-label="Last page" disabled={page() >= pages()} onClick={() => go(pages())}><Icon d={LAST} /></button>
        </nav>
      </div>
    </div>
  );
}
