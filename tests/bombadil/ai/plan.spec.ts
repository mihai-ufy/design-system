import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/plan", { widths: [1280, 390] });
const plans = extract((s: State) => [...s.document.querySelectorAll(".ds-plan")].map((p) => {
  const trig = p.querySelector(".ds-plan__toggle");
  const steps = [...p.querySelectorAll(".ds-plan__step")];
  const done = steps.filter((x) => x.classList.contains("ds-plan__step--done") || x.classList.contains("ds-plan__step--skipped")).length;
  const bar = p.querySelector('[role="progressbar"]');
  return { expanded: trig?.getAttribute("aria-expanded"), listShown: !!p.querySelector(".ds-plan__steps"), steps: steps.length,
    done, now: bar?.getAttribute("aria-valuenow"), max: bar?.getAttribute("aria-valuemax"), badge: p.querySelector(".ds-plan__title")?.textContent ?? "" };
}));
// The steps stay mounted while they animate closed: the list follows aria-expanded within a second.
export const plan_aria_expanded_matches_list = always(eventually(() => plans.current.every((p) => (p.expanded === "true") === p.listShown)).within(1, "seconds"));
export const plan_progress_matches_steps = always(() => plans.current.every((p) => !p.listShown || p.now === String(p.done)));
export const plan_badge_shows_count = always(() => plans.current.every((p) => !p.listShown || p.badge.includes(`${p.done}/${p.steps}`)));
const checks = extract((s: State) => [...s.document.querySelectorAll(".ds-plan__check")].map((b) => ({ pressed: b.getAttribute("aria-pressed"), name: b.getAttribute("aria-label"),
  width: b.getBoundingClientRect().width, height: b.getBoundingClientRect().height })));
export const plan_checks_labelled = always(() => checks.current.every((c) => (c.pressed === "true" || c.pressed === "false") && !!c.name));
export const plan_checks_keep_24px_hit_area = always(() => checks.current.every((c) => c.width >= 24 && c.height >= 24));
// Every plan, including the 160px-host demo, fits its host with its toggle inside: no internal overflow, no pushed-out toggle.
const fit = extract((s: State) => [...s.document.querySelectorAll(".ds-plan")].map((p) => {
  const r = p.getBoundingClientRect(), t = p.querySelector(".ds-plan__toggle")?.getBoundingClientRect();
  return { fits: p.scrollWidth <= p.clientWidth, toggleInside: !!t && t.right <= r.right + 0.5 && t.left >= r.left - 0.5 };
}));
export const plan_fits_its_host = always(() => fit.current.every((f) => f.fits && f.toggleInside));
