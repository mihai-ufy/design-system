import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/suggestion", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-suggestions")].map((g) => ({
  role: g.getAttribute("role"), name: g.getAttribute("aria-label"),
  buttons: [...g.querySelectorAll("button")].map((b) => ({ text: (b.textContent ?? "").trim(), type: b.getAttribute("type") })),
})));
export const suggestions_group_named = always(() => groups.current.every((g) => g.role === "group" && !!g.name));
export const suggestions_buttons_named = always(() => groups.current.every((g) => g.buttons.every((b) => b.text.length > 0 && b.type === "button")));
