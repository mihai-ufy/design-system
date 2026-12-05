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
export const books_labelled = always(() => bk.current.every((b) => b.role === "img" && b.label.includes(b.title) && b.title.length > 0));
export const books_have_size = always(() => bk.current.every((b) => b.w > 0));
