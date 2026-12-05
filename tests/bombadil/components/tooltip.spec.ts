import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere and hovering the triggers, at desktop, tablet and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/tooltip", { widths: [1280, 600, 390], hover: ".ds-tooltip-trigger" });
const tips = extract((s: State) => ({
  // Open ones: a tooltip animating out (data-closed) may overlap the next one for a moment.
  open: [...s.document.querySelectorAll(".ds-tooltip:not([data-closed])")].map((t) => ({ role: t.getAttribute("role"), text: (t.textContent ?? "").trim() })),
  describedBy: [...s.document.querySelectorAll(".ds-tooltip-trigger[aria-describedby]")].every((t) => !!s.document.getElementById(t.getAttribute("aria-describedby")!)),
}));
export const open_tooltips_have_role_and_text = always(() => tips.current.open.every((t) => t.role === "tooltip" && t.text.length > 0));
export const describedby_resolves = always(() => tips.current.describedBy);
export const at_most_one_tooltip_open = always(() => tips.current.open.length <= 1);
