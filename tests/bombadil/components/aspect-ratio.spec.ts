import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/aspect-ratio", { widths: [1280, 390] });
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-aspect-ratio")].map((e) => {
  const r = e.getBoundingClientRect(), p = e.parentElement?.getBoundingClientRect();
  return { w: r.width, h: r.height, ratio: parseFloat((e as HTMLElement).style.getPropertyValue("--ds-aspect-ratio")),
    noInnerScroll: e.scrollWidth <= e.clientWidth + 1,
    fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1) };
}));
export const ratio_is_honored = always(() => boxes.current.every((b) => b.w === 0 || b.h === 0 || Math.abs(b.w / b.h - b.ratio) < 0.05 * b.ratio));
export const ratio_is_usable = always(() => boxes.current.every((b) => Number.isFinite(b.ratio) && b.ratio > 0));
export const box_fits_host = always(() => boxes.current.every((b) => b.noInnerScroll && b.fitsParent));
