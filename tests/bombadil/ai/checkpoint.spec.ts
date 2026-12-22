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

// Every checkpoint fits its host: the label breaks long words instead of pushing the trigger past the
// 160px host, and no button is shrunk inside itself.
const fit = extract((s: State) => [...s.document.querySelectorAll<HTMLElement>(".ds-checkpoint")].flatMap((c) => {
  const r = c.getBoundingClientRect(), p = c.parentElement?.getBoundingClientRect();
  const out: string[] = [];
  if (p && (r.left < p.left - 0.5 || r.right > p.right + 0.5)) out.push(`checkpoint sits ${Math.round(r.left - p.left)}..${Math.round(r.right - p.right)}px against its host`);
  if (c.scrollWidth > c.clientWidth + 1) out.push(`checkpoint scrolls inside itself (${c.scrollWidth} > ${c.clientWidth})`);
  const label = c.querySelector(".ds-checkpoint__label");
  if (label && label.scrollWidth > label.clientWidth + 1) out.push(`label scrolls inside itself (${label.scrollWidth} > ${label.clientWidth})`);
  for (const b of c.querySelectorAll<HTMLElement>("button")) if (b.scrollWidth > b.clientWidth + 1) out.push(`trigger scrolls inside itself (${b.scrollWidth} > ${b.clientWidth})`);
  return out;
}));
export const fits_its_host = always(() => fit.current.length === 0);
