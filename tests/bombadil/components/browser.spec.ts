import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/browser");
const br = extract((s: State) => [...s.document.querySelectorAll(".ds-browser")].map((b) => ({
  dots: b.querySelectorAll(".ds-browser__dots i").length,
  barHidden: b.querySelector(".ds-browser__bar")?.getAttribute("aria-hidden") === "true",
  hasBody: !!b.querySelector(".ds-browser__body"),
  w: b.getBoundingClientRect().width,
})));
export const browser_structure_intact = always(() => br.current.every((b) => b.dots === 3 && b.barHidden && b.hasBody && b.w > 0));
