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
  // The bubble is border-box at a declared 260px (content-box, it painted 276px) capped at the viewport
  // minus 16px, and grows from a real side: an unknown placement drew "undefined center".
  tooWide: [...s.document.querySelectorAll<HTMLElement>(".ds-tooltip:not([data-closed])")]
    .filter((t) => t.getBoundingClientRect().width > Math.min(260, s.window.innerWidth - 16) + 1)
    .map((t) => `${Math.round(t.getBoundingClientRect().width)}px in a ${s.window.innerWidth}px window`),
  badOrigin: [...s.document.querySelectorAll<HTMLElement>(".ds-tooltip:not([data-closed])")]
    .filter((t) => { const o = t.style.getPropertyValue("--ds-floating-transform-origin"); return !o || o.includes("undefined"); })
    .map((t) => t.style.getPropertyValue("--ds-floating-transform-origin") || "(unset)"),
}));
export const open_tooltips_have_role_and_text = always(() => tips.current.open.every((t) => t.role === "tooltip" && t.text.length > 0));
export const describedby_resolves = always(() => tips.current.describedBy);
export const at_most_one_tooltip_open = always(() => tips.current.open.length <= 1);
export const tooltips_fit_the_declared_box = always(() => tips.current.tooWide.length === 0);
export const tooltips_grow_from_a_known_side = always(() => tips.current.badOrigin.length === 0);
