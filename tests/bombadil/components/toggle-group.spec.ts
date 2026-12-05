import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/toggle-group", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-togglegroup")].map((g) => {
  const items = [...g.querySelectorAll("button")];
  const pressed = items.filter((b) => b.getAttribute("aria-pressed") === "true" || b.getAttribute("aria-checked") === "true" || b.hasAttribute("data-pressed")).length;
  return { role: g.getAttribute("role"), n: items.length, pressed, single: g.querySelector("[role=radio]") !== null, named: items.every((b) => (b.textContent ?? "").trim() || b.getAttribute("aria-label")) };
}));
export const items_named = always(() => groups.current.every((g) => g.named));
export const single_groups_have_at_most_one_pressed = always(() => groups.current.every((g) => !g.single || g.pressed <= 1));
export const pressed_within_item_count = always(() => groups.current.every((g) => g.pressed <= g.n));
