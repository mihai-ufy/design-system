import "./TablePagination.css";
import { createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { NativeSelect } from "./NativeSelect";
import { useControllable } from "./useControllable";
import { Icon } from "../icons/Icon";
import { chevronLeft, chevronRight, chevronsLeft, chevronsRight } from "../icons/glyphs";

export interface TablePaginationProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Total number of rows across all pages. A count that is not a number (a missing field, NaN) reads as 0 rows. */
  count: number;
  /** Current page, 1-based (controlled). Shown clamped to 1…page count. */
  page?: number;
  /** Initial page when uncontrolled. Default 1. */
  defaultPage?: number;
  /** Called with the new page when a button or a page-size change moves it, also when controlled. */
  onPageChange?: (page: number) => void;
  /** Rows per page (controlled). */
  pageSize?: number;
  /** Initial rows per page. Defaults to the first `pageSizeOptions` entry, or 10 when there is none. */
  defaultPageSize?: number;
  /** Called with the new size when the select changes, also when controlled. */
  onPageSizeChange?: (size: number) => void;
  /** Choices for the "Rows per page" select, shown sorted with the current size added if missing. Pass `[]` to hide
   * the select. Default [10, 20, 30, 40, 50]. */
  pageSizeOptions?: number[];
  /** Content on the start side (e.g. a selection summary). Defaults to "Showing 1–10 of 57". */
  children?: JSX.Element;
}

const DEFAULT_SIZES = [10, 20, 30, 40, 50];

/** SVG chevrons, not text ones (‹ ›): text is bidi-mirrored, so the CSS RTL flip would double-mirror it. */
const NAV_GLYPHS = { "chevrons-left": chevronsLeft, "chevron-left": chevronLeft, "chevron-right": chevronRight, "chevrons-right": chevronsRight };
const NavIcon = (p: { name: keyof typeof NAV_GLYPHS }) => <Icon name={p.name} fallback={NAV_GLYPHS[p.name]} size="sm" class="ds-table-pagination__icon" />;

/** Table footer pagination: rows-per-page select, "Page X of Y" and first/previous/next/last buttons. */
export function TablePagination(props: TablePaginationProps) {
  const rest = omit(props, "count", "page", "defaultPage", "onPageChange", "pageSize", "defaultPageSize", "onPageSizeChange", "pageSizeOptions", "children", "class");
  const options = () => props.pageSizeOptions ?? DEFAULT_SIZES;
  const [size, setSize] = useControllable(() => props.pageSize, props.defaultPageSize ?? options()[0] ?? 10, (v) => props.onPageSizeChange?.(v));
  const [rawPage, setPage] = useControllable(() => props.page, props.defaultPage ?? 1, (v) => props.onPageChange?.(v));
  // A count that is not a number (a missing server field) reads as 0 rows, not "Page NaN of NaN".
  const count = () => (props.count >= 0 ? props.count : 0);
  const pages = () => Math.max(1, Math.ceil(count() / Math.max(size(), 1)));
  const page = () => Math.min(Math.max(rawPage(), 1), pages());
  const go = (p: number) => { if (p >= 1 && p <= pages() && p !== page()) setPage(p); };
  const from = () => (count() > 0 ? (page() - 1) * size() + 1 : 0);
  const to = () => Math.min(page() * size(), count());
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
        {props.children ?? `Showing ${from()}–${to()} of ${count()}`}
      </div>
      <div class="ds-table-pagination__controls">
        <Show when={options().length > 0}>
          <div class="ds-table-pagination__size">
            <label for={selectId}>Rows per page</label>
            <NativeSelect id={selectId} size="sm" fullWidth={false} value={String(size())}
              onChange={(e) => changeSize(Number(e.currentTarget.value))}>
              <For each={sizes()}>{(n) => <option value={String(n)} selected={n === size()}>{n}</option>}</For>
            </NativeSelect>
          </div>
        </Show>
        <span class="ds-table-pagination__status">Page {page()} of {pages()}</span>
        <nav class="ds-table-pagination__nav" aria-label="Pagination">
          {/* aria-disabled rather than disabled at the ends: a focused button keeps focus when it runs out (Last page
              takes you to the last page); `go` ignores the press. */}
          <button type="button" class="ds-table-pagination__btn ds-table-pagination__btn--edge" aria-label="First page" aria-disabled={page() <= 1 ? "true" : undefined} onClick={() => go(1)}><NavIcon name="chevrons-left" /></button>
          <button type="button" class="ds-table-pagination__btn" aria-label="Previous page" aria-disabled={page() <= 1 ? "true" : undefined} onClick={() => go(page() - 1)}><NavIcon name="chevron-left" /></button>
          <button type="button" class="ds-table-pagination__btn" aria-label="Next page" aria-disabled={page() >= pages() ? "true" : undefined} onClick={() => go(page() + 1)}><NavIcon name="chevron-right" /></button>
          <button type="button" class="ds-table-pagination__btn ds-table-pagination__btn--edge" aria-label="Last page" aria-disabled={page() >= pages() ? "true" : undefined} onClick={() => go(pages())}><NavIcon name="chevrons-right" /></button>
        </nav>
      </div>
    </div>
  );
}
