import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/aspect-ratio");
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-aspect-ratio")].map((e) => {
  const r = e.getBoundingClientRect();
  return { w: r.width, h: r.height, ratio: parseFloat((e as HTMLElement).style.getPropertyValue("--ds-aspect-ratio")) };
}));
export const ratio_is_honored = always(() => boxes.current.every((b) => b.w === 0 || b.h === 0 || Math.abs(b.w / b.h - b.ratio) < 0.05 * b.ratio));
