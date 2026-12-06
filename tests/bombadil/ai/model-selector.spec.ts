import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on the triggers and menu items (which highlights them), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/model-selector", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const ms = extract((s: State) => ({
  triggers: [...s.document.querySelectorAll(".ds-model-selector__trigger")].map((t) => ({
    name: (t.getAttribute("aria-label") ?? "").length > 0, expanded: t.getAttribute("aria-expanded"), text: (t.querySelector(".ds-model-selector__name")?.textContent ?? "").trim(),
  })),
  menus: [...s.document.querySelectorAll(".ds-model-selector__content")].map((m) => {
    const r = [...m.querySelectorAll("[role=menuitemradio]")];
    return { role: m.getAttribute("role"), checked: r.filter((x) => x.getAttribute("aria-checked") === "true").length, all: r.every((x) => ["true", "false"].includes(x.getAttribute("aria-checked") ?? "")) };
  }),
}));
export const triggers_named_with_state = always(() => ms.current.triggers.every((t) => t.name && (t.expanded === "true" || t.expanded === "false") && t.text.length > 0));
// Every item says aria-checked and at most one is checked (none when a controlled value is outside the list).
export const open_menu_has_one_checked_item = always(() => ms.current.menus.every((m) => m.role === "menu" && m.all && m.checked <= 1));
