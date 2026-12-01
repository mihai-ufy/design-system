import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/plan");
const plans = extract((s: State) => [...s.document.querySelectorAll(".ds-plan")].map((p) => {
  const trig = p.querySelector(".ds-plan__toggle");
  const steps = [...p.querySelectorAll(".ds-plan__step")];
  const done = steps.filter((x) => x.classList.contains("ds-plan__step--done") || x.classList.contains("ds-plan__step--skipped")).length;
  const bar = p.querySelector('[role="progressbar"]');
  return { expanded: trig?.getAttribute("aria-expanded"), listShown: !!p.querySelector(".ds-plan__steps"), steps: steps.length,
    done, now: bar?.getAttribute("aria-valuenow"), max: bar?.getAttribute("aria-valuemax"), badge: p.querySelector(".ds-plan__title")?.textContent ?? "" };
}));
export const plan_aria_expanded_matches_list = always(() => plans.current.every((p) => (p.expanded === "true") === p.listShown));
export const plan_progress_matches_steps = always(() => plans.current.every((p) => !p.listShown || p.now === String(p.done)));
export const plan_badge_shows_count = always(() => plans.current.every((p) => !p.listShown || p.badge.includes(`${p.done}/${p.steps}`)));
const checks = extract((s: State) => [...s.document.querySelectorAll(".ds-plan__check")].map((b) => ({ pressed: b.getAttribute("aria-pressed"), name: b.getAttribute("aria-label") })));
export const plan_checks_labelled = always(() => checks.current.every((c) => (c.pressed === "true" || c.pressed === "false") && !!c.name));
