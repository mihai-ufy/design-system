import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/context-card", { widths: [1280, 390] });
const cards = extract((s: State) => ({
  triggers: [...s.document.querySelectorAll(".ds-contextcard__trigger")].map((t) => ({
    named: (t.textContent ?? "").trim().length > 0,
    focusable: t.hasAttribute("href") || t.hasAttribute("tabindex") || t.tagName === "BUTTON",
    // A link trigger is a live, usable target: no blank or scriptable href ever reaches the DOM.
    href: t.tagName === "A" ? (t.getAttribute("href") ?? "") : null,
  })),
  openCards: s.document.querySelectorAll(".ds-contextcard").length,
  // The card caps at min(320px, viewport - 16px): it never paints past the window, however long its content.
  tooWide: [...s.document.querySelectorAll<HTMLElement>(".ds-contextcard")]
    .filter((c) => c.getBoundingClientRect().width > Math.min(320, s.window.innerWidth - 16) + 1)
    .map((c) => `${Math.round(c.getBoundingClientRect().width)}px in a ${s.window.innerWidth}px window`),
}));
export const triggers_have_names = always(() => cards.current.triggers.every((t) => t.named));
export const triggers_keyboard_reachable = always(() => cards.current.triggers.every((t) => t.focusable));
export const link_triggers_are_safe = always(() => cards.current.triggers.every((t) => t.href === null || (t.href.trim() && !/^(javascript|data|vbscript):/i.test(t.href.replace(/[\\t\\r\\n]/g, "").replace(/^[\\x00-\\x20]+/, "")))));
export const cards_fit_the_viewport = always(() => cards.current.tooWide.length === 0);
export const at_most_one_card_open = always(() => cards.current.openCards <= 1);
