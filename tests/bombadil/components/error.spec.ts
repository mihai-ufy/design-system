import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/error", { widths: [1280, 390] });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-error-message")].map((e) => ({
  role: e.getAttribute("role"),
  size: [...e.classList].find((c) => c.startsWith("ds-error-message--")) ?? "",
  text: e.querySelector("span")?.textContent?.trim() ?? "",
  iconHidden: e.querySelector("svg")?.getAttribute("aria-hidden") === "true",
  // --ds-danger-text in both themes (light #b91c1c, dark #f87171); --ds-danger itself is 3.6:1 on light.
  color: s.window.getComputedStyle(e).color,
  fits: e.scrollWidth <= e.clientWidth + 1,
})));
export const errors_are_alerts_with_text = always(() => items.current.every((e) =>
  e.role === "alert" && (e.size === "ds-error-message--sm" || e.size === "ds-error-message--md") &&
  e.text.length > 0 && e.iconHidden && (e.color === "rgb(185, 28, 28)" || e.color === "rgb(248, 113, 113)") && e.fits));
