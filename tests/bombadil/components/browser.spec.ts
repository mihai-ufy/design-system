import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/browser", { widths: [1280, 390] });
const br = extract((s: State) => [...s.document.querySelectorAll(".ds-browser")].map((b) => ({
  dots: b.querySelectorAll(".ds-browser__dots i").length,
  barHidden: b.querySelector(".ds-browser__bar")?.getAttribute("aria-hidden") === "true",
  hasBody: !!b.querySelector(".ds-browser__body"),
  w: b.getBoundingClientRect().width,
})));
export const browser_structure_intact = always(() => br.current.every((b) => b.dots === 3 && b.barHidden && b.hasBody && b.w > 0));
