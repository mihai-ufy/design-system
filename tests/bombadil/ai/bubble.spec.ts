import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/bubble", { widths: [1280, 390] });
const bubbles = extract((s: State) => [...s.document.querySelectorAll(".ds-bubble")].map((b) => ({
  v: b.getAttribute("data-variant"), a: b.getAttribute("data-align"), cls: b.className,
})));
export const bubble_data_matches_classes = always(() => bubbles.current.every((b) => b.cls.includes(`ds-bubble--${b.v}`) && b.cls.includes(`ds-bubble--${b.a}`) && !b.cls.includes("undefined")));
const links = extract((s: State) => [...s.document.querySelectorAll("a.ds-bubble__content")].map((a) => ({ href: a.getAttribute("href"), name: (a.textContent ?? "").trim().length > 0 })));
export const interactive_bubble_is_link_with_text = always(() => links.current.every((l) => !!l.href && l.name));
// The reactions pill overlaps the bubble edge it hangs on, but stays at least 24px tall and never reaches the next
// bubble: a 16px icon-only pill (padding 0) squashed its icons against the border.
const reactions = extract((s: State) => [...s.document.querySelectorAll(".ds-bubble__reactions")].map((r) => {
  const b = r.closest(".ds-bubble")!, rb = r.getBoundingClientRect(), bb = b.getBoundingClientRect();
  const next = b.nextElementSibling?.matches(".ds-bubble") ? b.nextElementSibling.getBoundingClientRect() : null;
  return { h: rb.height, overlaps: rb.top < bb.bottom && rb.bottom > bb.top, clearsNext: !next || rb.bottom <= next.top };
}));
export const reactions_pill_is_tall_and_clears_the_next_bubble = always(() => reactions.current.every((r) => r.h >= 24 && r.overlaps && r.clearsNext));
