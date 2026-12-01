import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/chain-of-thought");
const cots = extract((s: State) => [...s.document.querySelectorAll(".ds-cot")].map((c) => {
  const t = c.querySelector(".ds-cot__trigger");
  const content = c.querySelector(".ds-cot__content");
  return { expanded: t?.getAttribute("aria-expanded") ?? null, steps: c.querySelectorAll(".ds-cot__step").length, hasContent: !!content,
    active: c.querySelectorAll(".ds-cot__step--active").length, current: c.querySelectorAll('.ds-cot__step[aria-current="step"]').length };
}));
export const trigger_has_expanded_state = always(() => cots.current.every((c) => c.expanded === "true" || c.expanded === "false"));
export const collapsed_hides_steps = always(() => cots.current.every((c) => c.expanded === "true" || c.steps === 0));
export const active_step_is_current = always(() => cots.current.every((c) => c.active === c.current));
const srs = extract((s: State) => [...s.document.querySelectorAll(".ds-cot__step")].map((li) => (li.querySelector(".ds-cot__sr")?.textContent ?? "").trim()));
export const every_step_announces_status = always(() => srs.current.every((t) => /^\((Completed|In progress|Pending)\)$/.test(t)));
