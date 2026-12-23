import "./Pagination.css";
import { For, omit } from "solid-js";
import { useControllable } from "./useControllable";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronLeft, chevronRight, ellipsis } from "@neaguio/design-system-icons/glyphs";

export interface PaginationProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Total number of pages. A total below 1 shows the two arrows only, both disabled. Fractions round down; a
   * non-finite total reads as below 1. */
  total: number;
  /** Current page, 1-based (controlled), shown clamped to 1…total. Fractions round down; infinities clamp to the ends, NaN to 1. */
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Pages shown on each side of the current page. Fractions round down; a negative or non-finite count reads as 0. */
  siblings?: number;
  /** Show "Previous"/"Next" text beside the arrow icons. Default false; only boolean `true` counts. */
  showLabels?: boolean;
}

const ELLIPSIS = 0;

/** Icon chevron (not a ‹ › glyph: those are bidi-mirrored by the browser, so the CSS RTL flip would double-mirror them). */
const Chevron = (p: { name: "chevron-left" | "chevron-right" }) => <Icon name={p.name} fallback={p.name === "chevron-left" ? chevronLeft : chevronRight} size="xs" class="ds-pagination__icon" />;

/** Truncate a finite number, falling back when it is not finite (NaN, infinities). */
const whole = (v: number, fallback: number) => (Number.isFinite(v) ? Math.trunc(v) : fallback);

function range(page: number, total: number, sib: number): number[] {
  // A total below 1 (0, negative, NaN) has no page to list: without this the sentinel 0 lands in the set and the
  // nav shows a page button for a page that does not exist, plus an ellipsis beside it.
  if (!(total >= 1)) return [];
  const set = new Set([1, total]);
  // Clip the window to [1, total] instead of looping page-sib…page+sib: a huge (but finite) sibling count
  // would otherwise iterate far past both ends, and the window is at most total entries wide.
  for (let i = Math.max(1, page - sib); i <= Math.min(total, page + sib); i++) set.add(i);
  const out: number[] = [];
  [...set].sort((a, b) => a - b).forEach((n, i, a) => {
    if (i && n - a[i - 1] === 2) out.push(n - 1);
    else if (i && n - a[i - 1] > 2) out.push(ELLIPSIS);
    out.push(n);
  });
  return out;
}

export function Pagination(props: PaginationProps) {
  const rest = omit(props, "total", "page", "defaultPage", "onChange", "siblings", "showLabels", "class");
  const [raw, setPage] = useControllable(() => props.page, props.defaultPage ?? 1, (p) => props.onChange?.(p));
  const total = () => whole(props.total, 0);
  const siblings = () => Math.max(whole(props.siblings ?? 1, 0), 0);
  // One sanitised current page: fractional and non-finite values (page={2.7}, page={NaN}) used to leak
  // fractional buttons ("Page 2.2") or no current page at all, and total={Infinity} a "Page Infinity" button.
  // A non-finite page clamps to an end (+Infinity to the last page, -Infinity/NaN to the first), as page={99} does.
  const page = () => Math.min(Math.max(Number.isFinite(raw()) ? Math.trunc(raw()) : raw() > 0 ? Math.max(total(), 1) : 1, 1), Math.max(total(), 1));
  const go = (p: number) => { if (p < 1 || p > total() || p === page()) return; setPage(p); };
  // aria-disabled rather than disabled at the ends: a focused Previous or Next keeps focus when it runs out (going to
  // the first or last page), where `disabled` dropped it to the top of the page; `go` ignores the press.
  return (
    <nav aria-label="Pagination" {...rest} class={["ds-pagination", props.class]}>
      <button type="button" class="ds-pagination__item" aria-label="Previous page" aria-disabled={page() <= 1 ? "true" : undefined} onClick={() => go(page() - 1)}><Chevron name="chevron-left" />{props.showLabels === true && <span class="ds-pagination__label">Previous</span>}</button>
      <For each={range(page(), total(), siblings())}>{(n) => n === ELLIPSIS
        ? <span class="ds-pagination__ellipsis" aria-hidden="true"><Icon name="ellipsis" fallback={ellipsis} size="sm" /></span>
        : <button type="button" class="ds-pagination__item" aria-label={`Page ${n}`} aria-current={n === page() ? "page" : undefined} onClick={() => go(n)}>{n}</button>}
      </For>
      <button type="button" class="ds-pagination__item" aria-label="Next page" aria-disabled={page() >= total() ? "true" : undefined} onClick={() => go(page() + 1)}>{props.showLabels === true && <span class="ds-pagination__label">Next</span>}<Chevron name="chevron-right" /></button>
    </nav>
  );
}
