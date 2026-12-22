import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/browser", { widths: [1280, 390] });
const br = extract((s: State) => [...s.document.querySelectorAll(".ds-browser")].map((b) => {
  const body = b.querySelector(".ds-browser__body");
  const bar = b.querySelector(".ds-browser__bar")?.getBoundingClientRect();
  const url = b.querySelector(".ds-browser__url")?.getBoundingClientRect();
  const parent = b.parentElement?.getBoundingClientRect();
  const r = b.getBoundingClientRect();
  return {
    dots: b.querySelectorAll(".ds-browser__dots i").length,
    barHidden: b.querySelector(".ds-browser__bar")?.getAttribute("aria-hidden") === "true",
    hasBody: !!body,
    w: r.width,
    // The frame stays inside its host (including the 160px narrow-host demo) and the body's long word
    // breaks instead of scrolling sideways past the frame's client width.
    fitsParent: !parent || (r.left >= parent.left - 1 && r.right <= parent.right + 1),
    bodyFits: !!body && body.scrollWidth <= body.clientWidth + 1,
    // A drawn address pill stays inside the bar, ellipsized, never pushing the dots out.
    urlInsideBar: !url || (!!bar && url.left >= bar.left - 1 && url.right <= bar.right + 1),
    urlNonBlank: !b.querySelector(".ds-browser__url") || (b.querySelector(".ds-browser__url")!.textContent ?? "").trim().length > 0,
  };
}));
export const browser_structure_intact = always(() => br.current.every((b) => b.dots === 3 && b.barHidden && b.hasBody && b.w > 0));
export const browser_fits_host_with_its_contents = always(() => br.current.every((b) => b.fitsParent && b.bodyFits && b.urlInsideBar && b.urlNonBlank));
