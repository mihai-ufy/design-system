import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on the triggers and menu items (which highlights them), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/model-selector", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const ms = extract((s: State) => ({
  triggers: [...s.document.querySelectorAll(".ds-model-selector__trigger")].map((t) => {
    const r = t.getBoundingClientRect();
    return {
      name: (t.getAttribute("aria-label") ?? "").length > 0, expanded: t.getAttribute("aria-expanded"), text: (t.querySelector(".ds-model-selector__name")?.textContent ?? "").trim(),
      h: Math.round(r.height), w: r.width, parentW: t.parentElement?.getBoundingClientRect().width ?? Infinity, overflow: t.scrollWidth - t.clientWidth,
    };
  }),
  menus: [...s.document.querySelectorAll(".ds-model-selector__content")].map((m) => {
    const r = [...m.querySelectorAll("[role=menuitemradio]")];
    const rect = m.getBoundingClientRect();
    return { role: m.getAttribute("role"), checked: r.filter((x) => x.getAttribute("aria-checked") === "true").length, all: r.every((x) => ["true", "false"].includes(x.getAttribute("aria-checked") ?? "")), left: rect.left, right: rect.right, vw: s.window.innerWidth };
  }),
}));
export const triggers_named_with_state = always(() => ms.current.triggers.every((t) => t.name && (t.expanded === "true" || t.expanded === "false") && t.text.length > 0));
// Every item says aria-checked and at most one is checked (none when a controlled value is outside the list).
export const open_menu_has_one_checked_item = always(() => ms.current.menus.every((m) => m.role === "menu" && m.all && m.checked <= 1));
// Triggers sit at the shared sm control height and give up width (ellipsized name) instead of spilling past their host; an open panel stays inside the viewport.
export const triggers_and_panels_fit = always(() => ms.current.triggers.every((t) => t.h === 32 && t.w <= t.parentW + 1 && t.overflow <= 1)
  && ms.current.menus.every((m) => m.left >= -1 && m.right <= m.vw + 1));
