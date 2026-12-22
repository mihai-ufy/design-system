import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, paragraphs typed into the text fields, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/questionnaire", { widths: [1280, 390], paragraphs: true });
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
// Geometry, not just structure: every form (including the 160px narrow-host demo) stays inside its host with
// nothing scrolling sideways, and every choice and action button stays inside the form.
const fit = extract((s: State) => [...s.document.querySelectorAll("form.ds-questionnaire")].map((f) => {
  const r = f.getBoundingClientRect(), parent = f.parentElement?.getBoundingClientRect();
  const inside = (el: Element | null) => !el || (() => { const b = el.getBoundingClientRect(); return b.left >= r.left - 1 && b.right <= r.right + 1; })();
  return { fitsParent: !parent || (r.left >= parent.left - 1 && r.right <= parent.right + 1),
    noSideways: f.scrollWidth <= f.clientWidth + 1,
    choicesInside: [...f.querySelectorAll(".ds-questionnaire__choice")].every(inside),
    actionsInside: [...f.querySelectorAll(".ds-questionnaire__actions button")].every(inside) };
}));
export const questionnaire_fits_host_with_its_contents = always(() => fit.current.every((f) => f.fitsParent && f.noSideways && f.choicesInside && f.actionsInside));
