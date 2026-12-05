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
  })),
  openCards: s.document.querySelectorAll(".ds-contextcard").length,
}));
export const triggers_have_names = always(() => cards.current.triggers.every((t) => t.named));
export const triggers_keyboard_reachable = always(() => cards.current.triggers.every((t) => t.focusable));
export const at_most_one_card_open = always(() => cards.current.openCards <= 1);
