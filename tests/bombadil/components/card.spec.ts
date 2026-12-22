import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/card", { widths: [1280, 390] });
const cards = extract((s: State) => [...s.document.querySelectorAll(".ds-card")].map((c) => ({
  tag: c.tagName, href: c.hasAttribute("href"), hrefValue: c.getAttribute("href") ?? "", target: c.getAttribute("target") ?? "",
  rel: c.getAttribute("rel") ?? "", title: c.querySelector(":scope > .ds-card__title")?.tagName ?? null,
  titleText: c.querySelector(":scope > .ds-card__title")?.textContent ?? "", footerText: c.querySelector(":scope > .ds-card__footer")?.textContent ?? null,
  cls: c.className, overflow: c.scrollWidth - c.clientWidth,
  w: c.getBoundingClientRect().width, parentW: c.parentElement?.getBoundingClientRect().width ?? Infinity,
})));
// A card is a <section>, or a link (<a href>, interactive) when it has an href.
export const card_structure = always(() => cards.current.every((c) => (c.tag === "SECTION" || (c.tag === "A" && c.href && c.cls.includes("ds-card--interactive"))) && (c.title === null || c.title === "H3") && !/undefined|\s{2,}|\s$/.test(c.cls)));
// A long unbreakable word (the URL demo) breaks inside the card instead of spilling past its border.
export const card_content_fits = always(() => cards.current.every((c) => c.overflow <= 1));
// Only variant/padding classes with a stylesheet rule may be drawn, and a card never exceeds its host.
export const card_known_classes_fit_host = always(() => cards.current.every((c) => /ds-card--(default|muted|flat)\b/.test(c.cls) && /ds-card--pad-(none|sm|md|lg)\b/.test(c.cls) && c.w <= c.parentW + 1));
// Blank parts draw nothing, no dangerous href slips through, and a _blank link always carries the guard.
export const card_parts_safe = always(() => cards.current.every((c) =>
  (c.title === null || c.titleText.trim().length > 0) && (c.footerText === null || c.footerText.trim().length > 0)
  && !/^(javascript|data|vbscript):/i.test(c.hrefValue.trim()) && (c.target !== "_blank" || /noopener/.test(c.rel))));
