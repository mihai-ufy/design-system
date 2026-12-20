import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/card", { widths: [1280, 390] });
const cards = extract((s: State) => [...s.document.querySelectorAll(".ds-card")].map((c) => ({ tag: c.tagName, href: c.hasAttribute("href"), title: c.querySelector(":scope > .ds-card__title")?.tagName ?? null, cls: c.className, overflow: c.scrollWidth - c.clientWidth })));
// A card is a <section>, or a link (<a href>, interactive) when it has an href.
export const card_structure = always(() => cards.current.every((c) => (c.tag === "SECTION" || (c.tag === "A" && c.href && c.cls.includes("ds-card--interactive"))) && (c.title === null || c.title === "H3") && !/undefined|\s{2,}|\s$/.test(c.cls)));
// A long unbreakable word (the URL demo) breaks inside the card instead of spilling past its border.
export const card_content_fits = always(() => cards.current.every((c) => c.overflow <= 1));
