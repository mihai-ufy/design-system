import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/separator", { widths: [1280, 390] });
const seps = extract((s: State) => [...s.document.querySelectorAll(".ds-separator")].map((e) => {
  const r = e.getBoundingClientRect(), p = e.parentElement?.getBoundingClientRect();
  return {
    role: e.getAttribute("role"), o: e.getAttribute("data-orientation"), aria: e.getAttribute("aria-orientation"),
    cls: e.classList.contains(`ds-separator--${e.getAttribute("data-orientation")}`),
    w: r.width, h: r.height, fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1 && r.top >= p.top - 1 && r.bottom <= p.bottom + 1),
  };
}));
export const separator_role_valid = always(() => seps.current.every((e) => e.role === "none" || e.role === "separator"));
export const separator_orientation_consistent = always(() => seps.current.every((e) => (e.o === "horizontal" || e.o === "vertical") && e.cls && (e.aria === null || (e.role === "separator" && e.aria === e.o))));
// An unknown orientation drew an unstyled auto x auto div; every separator is a 1px line
// inside its parent (horizontal: 1px tall; vertical: 1px wide, at least one em tall).
export const separator_dimensions = always(() => seps.current.every((e) =>
  e.fitsParent && (e.o === "horizontal" ? e.h === 1 && e.w > 0 : e.o === "vertical" ? e.w === 1 && e.h >= 1 : false)));
