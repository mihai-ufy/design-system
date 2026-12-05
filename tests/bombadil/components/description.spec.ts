import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/description", { widths: [1280, 390] });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-description")].map((d) => ({
  title: d.querySelector(".ds-description__title")?.textContent?.trim() ?? "",
  hasContent: !!d.querySelector(".ds-description__content"),
  hints: [...d.querySelectorAll(".ds-description__hint")].map((h) => ({ role: h.getAttribute("role"), label: h.getAttribute("aria-label"), tab: h.getAttribute("tabindex") })),
})));
export const has_title_and_content = always(() => items.current.every((d) => d.title.length > 0 && d.hasContent));
export const hint_is_accessible = always(() => items.current.every((d) => d.hints.every((h) => h.role === "img" && !!h.label && h.tab === "0")));
