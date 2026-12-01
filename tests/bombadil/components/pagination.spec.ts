import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/pagination");

const navs = extract((s: State) => [...s.document.querySelectorAll("nav.ds-pagination")].map((n) => {
  const cur = [...n.querySelectorAll("[aria-current='page']")];
  const btn = (l: string) => n.querySelector<HTMLButtonElement>(`[aria-label='${l}']`);
  const nums = [...n.querySelectorAll("button[aria-label^='Page ']")].map((b) => Number(b.textContent));
  const curN = cur.length ? Number(cur[0].textContent) : -1;
  return {
    curCount: cur.length, curN, nums,
    last: nums.length ? nums[nums.length - 1] : 0,
    prevDisabled: btn("Previous page")?.disabled ?? null,
    nextDisabled: btn("Next page")?.disabled ?? null,
  };
}));
export const one_current_page = always(() => navs.current.every((n) => n.curCount === 1));
export const current_in_bounds = always(() => navs.current.every((n) => n.curN >= 1 && n.curN <= n.last && n.nums.includes(n.curN)));
export const prev_next_disabled_at_edges = always(() => navs.current.every((n) => n.prevDisabled === (n.curN === 1) && n.nextDisabled === (n.curN === n.last)));
export const first_and_last_reachable = always(() => navs.current.every((n) => n.nums[0] === 1));
