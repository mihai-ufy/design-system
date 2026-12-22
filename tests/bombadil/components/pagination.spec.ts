import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/pagination", { widths: [1280, 390] });

const navs = extract((s: State) => [...s.document.querySelectorAll("nav.ds-pagination")].map((n) => {
  const cur = [...n.querySelectorAll("[aria-current='page']")];
  const btn = (l: string) => n.querySelector<HTMLButtonElement>(`[aria-label='${l}']`);
  const nums = [...n.querySelectorAll("button[aria-label^='Page ']")].map((b) => Number(b.textContent));
  // Rendered size of each page button: a two-digit page must not bulge past a one-digit one.
  const pageSizes = [...n.querySelectorAll("button[aria-label^='Page ']")].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] as const; });
  const curN = cur.length ? Number(cur[0].textContent) : -1;
  return {
    curCount: cur.length, curN, nums,
    last: nums.length ? nums[nums.length - 1] : 0,
    // aria-disabled at the ends (they stay focusable), never `disabled`
    pageSizes,
    prevDisabled: btn("Previous page")?.disabled ? "disabled" : btn("Previous page")?.getAttribute("aria-disabled") === "true",
    nextDisabled: btn("Next page")?.disabled ? "disabled" : btn("Next page")?.getAttribute("aria-disabled") === "true",
  };
}));
export const one_current_page = always(() => navs.current.every((n) => n.curCount === 1));
export const current_in_bounds = always(() => navs.current.every((n) => n.curN >= 1 && n.curN <= n.last && n.nums.includes(n.curN)));
export const prev_next_disabled_at_edges = always(() => navs.current.every((n) => n.prevDisabled === (n.curN === 1) && n.nextDisabled === (n.curN === n.last)));
export const first_and_last_reachable = always(() => navs.current.every((n) => n.nums[0] === 1));
export const page_numbers_are_integers_in_order = always(() => navs.current.every((n) =>
  n.nums.every((v, i) => Number.isInteger(v) && v >= 1 && (i === 0 || v > n.nums[i - 1]))));
export const page_buttons_are_uniform_control_height = always(() => navs.current.every((n) =>
  n.pageSizes.every(([w, h]) => h === 32 && w === n.pageSizes[0][0])));
