import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/status-dot", { widths: [1280, 390] });

const dots = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-status-dot")].map((e) => ({
    hidden: e.getAttribute("aria-hidden"), role: e.getAttribute("role"), label: e.getAttribute("aria-label") ?? "",
  })));
// Either decorative (aria-hidden) or exposed as a labelled image, never both nor neither.
export const dot_decorative_or_labelled = always(() =>
  dots.current.every((x) => (x.hidden === "true" && x.role === null && x.label === "") || (x.hidden === null && x.role === "img" && x.label.trim().length > 0)));
