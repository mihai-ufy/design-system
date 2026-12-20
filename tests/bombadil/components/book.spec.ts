import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/book", { widths: [1280, 390] });
const bk = extract((s: State) => [...s.document.querySelectorAll(".ds-book")].map((b) => ({
  role: b.getAttribute("role"), label: b.getAttribute("aria-label") ?? "",
  title: b.querySelector(".ds-book__title")?.textContent ?? "", w: b.getBoundingClientRect().width,
})));
export const books_labelled = always(() => bk.current.every((b) => b.role === "img" && b.label.includes(b.title.trim()) && b.title.trim().length > 0));
export const books_have_size = always(() => bk.current.every((b) => b.w > 0));
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-book")].map((c) => {
  const r = c.getBoundingClientRect(), p = c.parentElement?.getBoundingClientRect();
  const cover = c.querySelector<HTMLElement>(".ds-book__cover");
  return {
    fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1),
    noInnerScroll: c.scrollWidth <= c.clientWidth + 1,
    coverFits: !!cover && cover.scrollWidth <= cover.clientWidth + 1,
  };
}));
// The long-title / narrow-host demo: no cover scrolls sideways and no book pushes past its host.
export const book_fits_its_parent = always(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll && x.coverFits));
