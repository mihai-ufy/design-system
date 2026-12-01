import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/progress");
const bars = extract((s: State) => [...s.document.querySelectorAll('.ds-progress [role="progressbar"]')].map((b) => ({
  now: b.getAttribute("aria-valuenow"), max: Number(b.getAttribute("aria-valuemax")), name: b.getAttribute("aria-label"),
  indeterminate: b.classList.contains("ds-progress__track--indeterminate"),
})));
export const progress_values_in_bounds = always(() => bars.current.every((b) => b.now === null || (Number(b.now) >= 0 && Number(b.now) <= b.max)));
export const progress_indeterminate_has_no_value = always(() => bars.current.every((b) => b.indeterminate === (b.now === null)));
export const progress_has_name = always(() => bars.current.every((b) => !!b.name));
