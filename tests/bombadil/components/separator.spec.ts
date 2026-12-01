import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/separator");
const seps = extract((s: State) => [...s.document.querySelectorAll(".ds-separator")].map((e) => ({
  role: e.getAttribute("role"), o: e.getAttribute("data-orientation"), aria: e.getAttribute("aria-orientation"),
  cls: e.classList.contains(`ds-separator--${e.getAttribute("data-orientation")}`),
})));
export const separator_role_valid = always(() => seps.current.every((e) => e.role === "none" || e.role === "separator"));
export const separator_orientation_consistent = always(() => seps.current.every((e) => (e.o === "horizontal" || e.o === "vertical") && e.cls && (e.aria === null || (e.role === "separator" && e.aria === e.o))));
