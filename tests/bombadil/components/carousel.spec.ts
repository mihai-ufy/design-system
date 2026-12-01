import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/carousel");
const cs = extract((s: State) => [...s.document.querySelectorAll(".ds-carousel")].map((c) => {
  const v = c.querySelector(".ds-carousel__viewport") as HTMLElement | null;
  const prev = c.querySelector(".ds-carousel__btn--prev") as HTMLButtonElement | null;
  const next = c.querySelector(".ds-carousel__btn--next") as HTMLButtonElement | null;
  const vert = c.getAttribute("data-orientation") === "vertical";
  const pos = v ? Math.abs(vert ? v.scrollTop : v.scrollLeft) : 0;
  const max = v ? (vert ? v.scrollHeight - v.clientHeight : v.scrollWidth - v.clientWidth) : 0;
  return { role: c.getAttribute("role"), prevDis: prev?.disabled ?? null, nextDis: next?.disabled ?? null, pos, max };
}));
export const carousel_region = always(() => cs.current.every((c) => c.role === "region"));
export const carousel_prev_disabled_at_start = always(() => cs.current.every((c) => c.prevDis === null || c.pos > 2 || c.prevDis));
export const carousel_next_disabled_at_end = always(() => cs.current.every((c) => c.nextDis === null || c.pos < c.max - 2 || c.nextDis));
