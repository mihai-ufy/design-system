import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/feedback", { widths: [1280, 390] });

const forms = extract((s: State) => [...s.document.querySelectorAll(".ds-feedback")].map((f) => {
  const radios = [...f.querySelectorAll<HTMLElement>("[role=radio]")];
  const submit = f.querySelector<HTMLButtonElement>("button[type=submit]");
  const group = f.querySelector("[role=radiogroup]");
  return {
    sent: !!f.querySelector(".ds-feedback__thanks"),
    radios: radios.length,
    checked: radios.filter((r) => r.getAttribute("aria-checked") === "true").length,
    tabStops: radios.filter((r) => r.tabIndex === 0).length,
    on: radios.filter((r) => r.classList.contains("ds-feedback__rating--on")).length,
    submitDisabled: submit?.disabled ?? null,
    labelled: !!group && !!s.document.getElementById(group.getAttribute("aria-labelledby") ?? ""),
    titleText: f.querySelector(".ds-feedback__title")?.textContent.trim() ?? "",
    overflow: f.scrollWidth - f.clientWidth,
    w: f.getBoundingClientRect().width,
    parentW: f.parentElement?.getBoundingClientRect().width ?? Infinity,
  };
}));
export const single_rating_and_roving_tabindex = always(() => forms.current.every((f) => f.sent || (f.radios === 5 && f.checked <= 1 && f.on === f.checked && f.tabStops === 1)));
export const submit_enabled_iff_rated = always(() => forms.current.every((f) => f.sent || f.submitDisabled === (f.checked === 0)));
export const group_labelled = always(() => forms.current.every((f) => f.sent || f.labelled));
// A blank label would leave the radiogroup unnamed, and a narrow host must cap the card instead of overflowing it.
export const title_non_blank_and_fits_host = always(() => forms.current.every((f) => f.sent || (f.titleText.length > 0 && f.overflow <= 1 && f.w <= f.parentW + 1)));
