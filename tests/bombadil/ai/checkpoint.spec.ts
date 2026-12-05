import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/checkpoint", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const cps = extract((s: State) => [...s.document.querySelectorAll(".ds-checkpoint")].map((c) => ({
  role: c.getAttribute("role"), cls: c.className, rule: c.querySelector(".ds-checkpoint__rule")?.getAttribute("aria-hidden") ?? null,
  btnsNamed: [...c.querySelectorAll("button")].every((b) => (b.textContent ?? "").trim().length > 0 || !!b.getAttribute("aria-label")),
})));
export const interactive_content_not_hidden_by_role = always(() => cps.current.every((c) => c.role !== "separator"));
export const rule_is_decorative = always(() => cps.current.every((c) => c.rule === "true"));
export const trigger_buttons_named = always(() => cps.current.every((c) => c.btnsNamed));
export const no_stray_class_tokens = always(() => cps.current.every((c) => !c.cls.includes("undefined") && !/\s$/.test(c.cls)));
