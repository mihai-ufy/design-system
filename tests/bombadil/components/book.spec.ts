import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/book");
const bk = extract((s: State) => [...s.document.querySelectorAll(".ds-book")].map((b) => ({
  role: b.getAttribute("role"), label: b.getAttribute("aria-label") ?? "",
  title: b.querySelector(".ds-book__title")?.textContent ?? "", w: b.getBoundingClientRect().width,
})));
export const books_labelled = always(() => bk.current.every((b) => b.role === "img" && b.label.includes(b.title) && b.title.length > 0));
export const books_have_size = always(() => bk.current.every((b) => b.w > 0));
