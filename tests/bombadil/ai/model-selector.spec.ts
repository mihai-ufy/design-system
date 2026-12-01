import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/model-selector");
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
export const open_menu_has_one_checked_item = always(() => ms.current.menus.every((m) => m.role === "menu" && m.all && m.checked <= 1));
