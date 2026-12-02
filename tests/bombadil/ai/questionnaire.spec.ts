import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/questionnaire");
const qs = extract((s: State) => [...s.document.querySelectorAll("form.ds-questionnaire")].map((f) => {
  const bar = f.querySelector('[role="progressbar"]');
  const fs = f.querySelector("fieldset");
  const ids = (fs?.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
  // A single-question form shows no progressbar: treat it as step 1 of 1.
  return { bar: !!bar, now: bar ? Number(bar.getAttribute("aria-valuenow")) : 1, max: bar ? Number(bar.getAttribute("aria-valuemax")) : 1,
    text: f.querySelector(".ds-questionnaire__progress-text")?.textContent, legend: !!f.querySelector("legend")?.textContent,
    danglingRef: ids.some((id) => !s.document.getElementById(id)),
    buttons: [...f.querySelectorAll(".ds-questionnaire__actions button")].map((b) => b.textContent),
    checked: [...f.querySelectorAll(".ds-questionnaire__control")].filter((c) => (c as HTMLInputElement).checked).length,
    radios: f.querySelectorAll("input[type=radio]").length };
}));
export const questionnaire_progress_in_bounds = always(() => qs.current.every((q) => q.now >= 1 && q.now <= q.max && (!q.bar || q.text === `${q.now} of ${q.max}`)));
export const questionnaire_has_legend = always(() => qs.current.every((q) => q.legend));
export const questionnaire_describedby_resolves = always(() => qs.current.every((q) => !q.danglingRef));
export const questionnaire_last_step_submits = always(() => qs.current.every((q) => (q.now === q.max) === q.buttons.includes("Submit")));
export const questionnaire_radio_single_choice = always(() => qs.current.every((q) => q.radios === 0 || q.checked <= 1));
