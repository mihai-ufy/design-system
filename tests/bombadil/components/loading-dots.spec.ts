import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/loading-dots");
const dots = extract((s: State) => [...s.document.querySelectorAll(".ds-loading-dots")].map((d) => ({
  role: d.getAttribute("role"), name: d.getAttribute("aria-label") ?? "", n: d.querySelectorAll(".ds-loading-dots__dot").length,
  hidden: [...d.querySelectorAll(".ds-loading-dots__dot")].every((x) => x.getAttribute("aria-hidden") === "true"),
})));
export const dots_are_status_with_name = always(() => dots.current.every((d) => d.role === "status" && d.name.length > 0));
export const three_hidden_dots = always(() => dots.current.every((d) => d.n === 3 && d.hidden));
