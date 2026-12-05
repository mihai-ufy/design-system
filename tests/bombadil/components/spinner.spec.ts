import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/spinner", { widths: [1280, 390] });

const spinners = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-spinner")].map((e) => ({
    role: e.getAttribute("role"), label: e.getAttribute("aria-label") ?? "", svgHidden: e.querySelector("svg")?.getAttribute("aria-hidden"),
  })));
export const spinner_is_labelled_status = always(() =>
  spinners.current.every((x) => x.role === "status" && x.label.length > 0 && x.svgHidden === "true"));
