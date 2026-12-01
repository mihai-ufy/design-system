import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/table-pagination");

const bars = extract((s: State) => [...s.document.querySelectorAll(".ds-table-pagination")].map((root) => {
  const m = (root.querySelector(".ds-table-pagination__status")?.textContent ?? "").match(/^Page (\d+) of (\d+)$/);
  const btn = (l: string) => root.querySelector<HTMLButtonElement>(`[aria-label='${l}']`);
  return {
    page: m ? Number(m[1]) : NaN,
    pages: m ? Number(m[2]) : NaN,
    prevOff: btn("Previous page")?.disabled ?? false,
    firstOff: btn("First page")?.disabled ?? false,
    nextOff: btn("Next page")?.disabled ?? false,
    lastOff: btn("Last page")?.disabled ?? false,
  };
}));
export const page_within_range = always(() => bars.current.every((b) => b.page >= 1 && b.page <= b.pages));
export const start_buttons_disabled_only_on_first_page = always(() =>
  bars.current.every((b) => b.prevOff === (b.page === 1) && b.firstOff === (b.page === 1)));
export const end_buttons_disabled_only_on_last_page = always(() =>
  bars.current.every((b) => b.nextOff === (b.page === b.pages) && b.lastOff === (b.page === b.pages)));
