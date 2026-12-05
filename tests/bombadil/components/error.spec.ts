import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/error", { widths: [1280, 390] });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-error-message")].map((e) => ({
  role: e.getAttribute("role"),
  text: e.querySelector("span")?.textContent?.trim() ?? "",
  iconHidden: e.querySelector("svg")?.getAttribute("aria-hidden") === "true",
})));
export const errors_are_alerts_with_text = always(() => items.current.every((e) => e.role === "alert" && e.text.length > 0 && e.iconHidden));
