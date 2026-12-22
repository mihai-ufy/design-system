import "./TablePagination.css";
import { createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { NativeSelect } from "./NativeSelect";
import { useControllable } from "./useControllable";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronLeft, chevronRight, chevronsLeft, chevronsRight } from "@neaguio/design-system-icons/glyphs";

export interface TablePaginationProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Total number of rows across all pages. Fractions round down; a non-finite or negative count (a missing field,
   * NaN) reads as 0 rows. */
  count: number;
  /** Current page, 1-based (controlled). Shown clamped to 1…page count. Fractions round down; infinities clamp to
   * the ends, NaN to the first page. */
  page?: number;
  /** Initial page when uncontrolled. Default 1. Sanitized like `page`. */
  defaultPage?: number;
  /** Called with the new page when a button or a page-size change moves it, also when controlled. Only a function
   * counts. */
  onPageChange?: (page: number) => void;
  /** Rows per page (controlled). Only a whole number of 1 or more counts; anything else reads as the first
   * `pageSizeOptions` entry, or 10. */
  pageSize?: number;
  /** Initial rows per page. Defaults to the first `pageSizeOptions` entry, or 10 when there is none. Sanitized like
   * `pageSize`. */
  defaultPageSize?: number;
  /** Called with the new size when the select changes, also when controlled. Only a function counts. */
  onPageSizeChange?: (size: number) => void;
  /** Choices for the "Rows per page" select, shown sorted with the current size added if missing. Only whole sizes
   * of 1 or more are kept (duplicates collapse); a non-array reads as the default, and an array with no usable size
   * (including `[]`) hides the select. Default [10, 20, 30, 40, 50]. */
  pageSizeOptions?: number[];
  /** Content on the start side (e.g. a selection summary). Defaults to "Showing 1–10 of 57". */
  children?: JSX.Element;
}

const DEFAULT_SIZES = [10, 20, 30, 40, 50];

/** A page size as a whole number of 1 or more, or undefined when it is below 1, fractional or non-finite. As in DataTable. */
const wholeSize = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) && Math.trunc(v) >= 1 ? Math.trunc(v) : undefined);

/** Cleaned `pageSizeOptions`: undefined when the prop is absent (the caller uses the default), otherwise only whole
 * sizes of 1 or more, de-duplicated and sorted. An array with no usable size stays empty, which hides the select. */
function cleanOptions(raw: unknown): number[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return [...new Set(raw.map(wholeSize).filter((n): n is number => n !== undefined))].sort((a, b) => a - b);
}

/** SVG chevrons, not text ones (‹ ›): text is bidi-mirrored, so the CSS RTL flip would double-mirror it. */
const NAV_GLYPHS = { "chevrons-left": chevronsLeft, "chevron-left": chevronLeft, "chevron-right": chevronRight, "chevrons-right": chevronsRight };
const NavIcon = (p: { name: keyof typeof NAV_GLYPHS }) => <Icon name={p.name} fallback={NAV_GLYPHS[p.name]} size="sm" class="ds-table-pagination__icon" />;

/** Table footer pagination: rows-per-page select, "Page X of Y" and first/previous/next/last buttons. */
export function TablePagination(props: TablePaginationProps) {
  const rest = omit(props, "count", "page", "defaultPage", "onPageChange", "pageSize", "defaultPageSize", "onPageSizeChange", "pageSizeOptions", "children", "class");
  const options = () => cleanOptions(props.pageSizeOptions) ?? DEFAULT_SIZES;
  const [rawSize, setSize] = useControllable(() => props.pageSize, wholeSize(props.defaultPageSize) ?? options()[0] ?? 10,
    (v) => { if (typeof props.onPageSizeChange === "function") props.onPageSizeChange(v); });
  const [rawPage, setPage] = useControllable(() => props.page, props.defaultPage ?? 1,
    (v) => { if (typeof props.onPageChange === "function") props.onPageChange(v); });
  // A count that is not a finite number (a missing server field, NaN, Infinity) reads as 0 rows, not "Page NaN of
  // NaN" or "Page 1 of Infinity"; fractions round down so the summary never shows "of 25.7".
  const count = () => (typeof props.count === "number" && Number.isFinite(props.count) ? Math.max(0, Math.trunc(props.count)) : 0);
  // A degenerate size (0, -3, 2.5, NaN) would show "Showing 1–0" and divide by it; fall back to the first usable
  // option (or 10), so `size()` is always a whole number of 1 or more.
  const size = () => wholeSize(rawSize()) ?? options()[0] ?? 10;
  const pages = () => Math.max(1, Math.ceil(count() / size()));
  // One sanitised current page, as in Pagination: fractions round down, +Infinity clamps to the last page and
  // -Infinity/NaN/a non-number to the first, then clamps to 1…pages.
  const page = () => {
    const raw = rawPage();
    const v = typeof raw === "number" && Number.isFinite(raw) ? Math.trunc(raw) : typeof raw === "number" && raw > 0 ? pages() : 1;
    return Math.min(Math.max(v, 1), pages());
  };
  const go = (p: number) => { if (p >= 1 && p <= pages() && p !== page()) setPage(p); };
  const from = () => (count() > 0 ? (page() - 1) * size() + 1 : 0);
  const to = () => Math.min(page() * size(), count());
  const sizes = () => [...new Set([...options(), size()])].sort((a, b) => a - b);
  const changeSize = (next: number) => {
    const clean = wholeSize(next);
    if (clean === undefined) return; // never divide by, or report, a size that is not a whole number of 1 or more
    // Keep the first visible row on screen, like TanStack Table's setPageSize.
    const first = (page() - 1) * size();
    setSize(clean);
    const p = Math.floor(first / clean) + 1;
    if (p !== page()) setPage(p);
  };
  const selectId = createUniqueId();

  const extraClass = () => (typeof props.class === "string" && props.class.trim() !== "" ? props.class : undefined);
  return (
    <div {...rest} class={["ds-table-pagination", extraClass()]}>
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
