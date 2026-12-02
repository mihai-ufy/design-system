import "./Pagination.css";
import { For, omit } from "solid-js";
import { useControllable } from "./useControllable";
import type { JSX } from "@solidjs/web";

export interface PaginationProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Total number of pages. */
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

/** SVG chevron (not a ‹ › glyph: those are bidi-mirrored by the browser, so a CSS flip would double-mirror them). */
const Chevron = (p: { d: string }) => (
  <svg class="ds-pagination__icon" aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);

function range(page: number, total: number, sib: number): number[] {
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
  return (
    <nav aria-label="Pagination" {...rest} class={["ds-pagination", props.class]}>
      <button type="button" class="ds-pagination__item" aria-label="Previous page" disabled={page() <= 1} onClick={() => go(page() - 1)}><Chevron d="M10 4 6 8l4 4" />{props.showLabels && <span class="ds-pagination__label">Previous</span>}</button>
      <For each={range(page(), props.total, props.siblings ?? 1)}>{(n) => n === ELLIPSIS
        ? <span class="ds-pagination__ellipsis" aria-hidden="true">…</span>
        : <button type="button" class="ds-pagination__item" aria-label={`Page ${n}`} aria-current={n === page() ? "page" : undefined} onClick={() => go(n)}>{n}</button>}
      </For>
      <button type="button" class="ds-pagination__item" aria-label="Next page" disabled={page() >= props.total} onClick={() => go(page() + 1)}>{props.showLabels && <span class="ds-pagination__label">Next</span>}<Chevron d="M6 4l4 4-4 4" /></button>
    </nav>
  );
}
