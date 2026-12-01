import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/error");

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-error-message")].map((e) => ({
  role: e.getAttribute("role"),
  text: e.querySelector("span")?.textContent?.trim() ?? "",
  iconHidden: e.querySelector("svg")?.getAttribute("aria-hidden") === "true",
})));
export const errors_are_alerts_with_text = always(() => items.current.every((e) => e.role === "alert" && e.text.length > 0 && e.iconHidden));
