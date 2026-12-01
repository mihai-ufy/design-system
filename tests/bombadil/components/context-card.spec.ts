import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/context-card");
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
