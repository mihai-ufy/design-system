import "./Pagination.css";
import { For, omit } from "solid-js";
import { useControllable } from "./useControllable";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronLeft, chevronRight, ellipsis } from "../icons/glyphs";

export interface PaginationProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Total number of pages. A total below 1 shows the two arrows only, both disabled. */
  total: number;
  /** Current page, 1-based (controlled). */
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Pages shown on each side of the current page. */
  siblings?: number;
  /** Show "Previous"/"Next" text beside the arrow icons. */
  showLabels?: boolean;
}

const ELLIPSIS = 0;

/** Icon chevron (not a ‹ › glyph: those are bidi-mirrored by the browser, so the CSS RTL flip would double-mirror them). */
const Chevron = (p: { name: "chevron-left" | "chevron-right" }) => <Icon name={p.name} fallback={p.name === "chevron-left" ? chevronLeft : chevronRight} size="xs" class="ds-pagination__icon" />;

function range(page: number, total: number, sib: number): number[] {
  // A total below 1 (0, negative, NaN) has no page to list: without this the sentinel 0 lands in the set and the
  // nav shows a page button for a page that does not exist, plus an ellipsis beside it.
  if (!(total >= 1)) return [];
  const set = new Set([1, total]);
  for (let i = page - sib; i <= page + sib; i++) if (i > 0 && i <= total) set.add(i);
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
  const page = () => Math.min(Math.max(raw(), 1), Math.max(props.total, 1));
  const go = (p: number) => { if (p < 1 || p > props.total || p === page()) return; setPage(p); };
  // aria-disabled rather than disabled at the ends: a focused Previous or Next keeps focus when it runs out (going to
  // the first or last page), where `disabled` dropped it to the top of the page; `go` ignores the press.
  return (
    <nav aria-label="Pagination" {...rest} class={["ds-pagination", props.class]}>
      <button type="button" class="ds-pagination__item" aria-label="Previous page" aria-disabled={page() <= 1 ? "true" : undefined} onClick={() => go(page() - 1)}><Chevron name="chevron-left" />{props.showLabels && <span class="ds-pagination__label">Previous</span>}</button>
      <For each={range(page(), props.total, props.siblings ?? 1)}>{(n) => n === ELLIPSIS
        ? <span class="ds-pagination__ellipsis" aria-hidden="true"><Icon name="ellipsis" fallback={ellipsis} size="sm" /></span>
        : <button type="button" class="ds-pagination__item" aria-label={`Page ${n}`} aria-current={n === page() ? "page" : undefined} onClick={() => go(n)}>{n}</button>}
      </For>
      <button type="button" class="ds-pagination__item" aria-label="Next page" aria-disabled={page() >= props.total ? "true" : undefined} onClick={() => go(page() + 1)}>{props.showLabels && <span class="ds-pagination__label">Next</span>}<Chevron name="chevron-right" /></button>
    </nav>
  );
}
