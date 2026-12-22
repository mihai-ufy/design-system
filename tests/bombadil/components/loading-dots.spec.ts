import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/loading-dots", { widths: [1280, 390] });
const dots = extract((s: State) => [...s.document.querySelectorAll(".ds-loading-dots")].map((d) => ({
  role: d.getAttribute("role"), name: d.getAttribute("aria-label") ?? "", n: d.querySelectorAll(".ds-loading-dots__dot").length,
  hidden: [...d.querySelectorAll(".ds-loading-dots__dot")].every((x) => x.getAttribute("aria-hidden") === "true"),
  cls: d.className, scrollW: d.scrollWidth, clientW: d.clientWidth,
  parentW: d.parentElement?.getBoundingClientRect().width ?? Infinity, w: d.getBoundingClientRect().width,
})));
export const dots_are_status_with_name = always(() => dots.current.every((d) => d.role === "status" && d.name.trim().length > 0));
export const three_hidden_dots = always(() => dots.current.every((d) => d.n === 3 && d.hidden));
// Only sizes with a stylesheet rule may be drawn.
export const dots_use_known_size = always(() =>
  dots.current.every((d) => /ds-loading-dots--(sm|md|lg)\b/.test(d.cls) && !/ds-loading-dots--(?!sm\b|md\b|lg\b)\S/.test(d.cls)));
// A capped host (the 24px demo) shrinks the row instead of overflowing itself or its parent.
export const dots_fit_their_parent = always(() =>
  dots.current.every((d) => d.scrollW <= d.clientW && d.w <= d.parentW + 1));
