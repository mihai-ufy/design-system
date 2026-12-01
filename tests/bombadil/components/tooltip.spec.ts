import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/tooltip");
const tips = extract((s: State) => ({
  open: [...s.document.querySelectorAll(".ds-tooltip")].map((t) => ({ role: t.getAttribute("role"), text: (t.textContent ?? "").trim() })),
  describedBy: [...s.document.querySelectorAll(".ds-tooltip-trigger[aria-describedby]")].every((t) => !!s.document.getElementById(t.getAttribute("aria-describedby")!)),
}));
export const open_tooltips_have_role_and_text = always(() => tips.current.open.every((t) => t.role === "tooltip" && t.text.length > 0));
export const describedby_resolves = always(() => tips.current.describedBy);
export const at_most_one_tooltip_open = always(() => tips.current.open.length <= 1);
