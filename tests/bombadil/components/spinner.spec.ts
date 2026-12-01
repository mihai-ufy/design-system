import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/spinner");

const spinners = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-spinner")].map((e) => ({
    role: e.getAttribute("role"), label: e.getAttribute("aria-label") ?? "", svgHidden: e.querySelector("svg")?.getAttribute("aria-hidden"),
  })));
export const spinner_is_labelled_status = always(() =>
  spinners.current.every((x) => x.role === "status" && x.label.length > 0 && x.svgHidden === "true"));
