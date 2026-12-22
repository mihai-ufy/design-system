import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/chain-of-thought", { widths: [1280, 390] });
const cots = extract((s: State) => [...s.document.querySelectorAll(".ds-cot")].map((c) => {
  const t = c.querySelector(".ds-cot__trigger");
  const content = c.querySelector(".ds-cot__content");
  return { expanded: t?.getAttribute("aria-expanded") ?? null, steps: c.querySelectorAll(".ds-cot__step").length, hasContent: !!content,
    active: c.querySelectorAll(".ds-cot__step--active").length, current: c.querySelectorAll('.ds-cot__step[aria-current="step"]').length };
}));
export const trigger_has_expanded_state = always(() => cots.current.every((c) => c.expanded === "true" || c.expanded === "false"));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const collapsed_hides_steps = always(eventually(() => cots.current.every((c) => c.expanded === "true" || c.steps === 0)).within(1, "seconds"));
export const active_step_is_current = always(() => cots.current.every((c) => c.active === c.current));
const srs = extract((s: State) => [...s.document.querySelectorAll(".ds-cot__step")].map((li) => (li.querySelector(".ds-cot__sr")?.textContent ?? "").trim()));
export const every_step_announces_status = always(() => srs.current.every((t) => /^\((Completed|In progress|Pending)\)$/.test(t)));

const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-cot")].map((c) => {
  const rect = c.getBoundingClientRect();
  const parentRect = c.parentElement?.getBoundingClientRect();
  const trig = c.querySelector(".ds-cot__trigger")?.getBoundingClientRect();
  const chev = c.querySelector(".ds-cot__chevron")?.getBoundingClientRect();
  return {
    fitsParent: !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1),
    noInnerScroll: c.scrollWidth <= c.clientWidth + 1,
    chevInside: !trig || !chev || (chev.left >= trig.left - 1 && chev.right <= trig.right + 1),
  };
}));
// The long-steps demo (a 200px container) must break inside it and keep its chevron in the trigger.
// Eventually: a cot can be mid-resize when the viewport width switches.
export const cot_fits_its_parent = always(eventually(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll)).within(1, "seconds"));
export const cot_chevron_stays_in_trigger = always(eventually(() => boxes.current.every((x) => x.chevInside)).within(1, "seconds"));

const results = extract((s: State) => [...s.document.querySelectorAll(".ds-cot__results")].map((u) => {
  const names = [...u.querySelectorAll("li")].map((li) => (li.textContent ?? "").trim());
  return names.length > 0 && names.every(Boolean) && new Set(names).size === names.length;
}));
export const search_results_are_unique_and_non_blank = always(() => results.current.every(Boolean));
