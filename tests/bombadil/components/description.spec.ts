import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/description");

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-description")].map((d) => ({
  title: d.querySelector(".ds-description__title")?.textContent?.trim() ?? "",
  hasContent: !!d.querySelector(".ds-description__content"),
  hints: [...d.querySelectorAll(".ds-description__hint")].map((h) => ({ role: h.getAttribute("role"), label: h.getAttribute("aria-label"), tab: h.getAttribute("tabindex") })),
})));
export const has_title_and_content = always(() => items.current.every((d) => d.title.length > 0 && d.hasContent));
export const hint_is_accessible = always(() => items.current.every((d) => d.hints.every((h) => h.role === "img" && !!h.label && h.tab === "0")));
