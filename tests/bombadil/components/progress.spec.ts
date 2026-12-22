import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/progress", { widths: [1280, 390] });
const bars = extract((s: State) => [...s.document.querySelectorAll('.ds-progress [role="progressbar"]')].map((b) => ({
  now: b.getAttribute("aria-valuenow"), max: Number(b.getAttribute("aria-valuemax")), name: b.getAttribute("aria-label"),
  indeterminate: b.classList.contains("ds-progress__track--indeterminate"),
})));
export const progress_values_in_bounds = always(() => bars.current.every((b) => b.now === null || (Number(b.now) >= 0 && Number(b.now) <= b.max)));
export const progress_indeterminate_has_no_value = always(() => bars.current.every((b) => b.indeterminate === (b.now === null)));
export const progress_has_name = always(() => bars.current.every((b) => !!b.name));
const roots = extract((s: State) => [...s.document.querySelectorAll(".ds-progress")].map((c) => c.className));
// Unknown sizes/tones would draw a class with no stylesheet rule (0px, transparent bar), so every
// root carries only a known size and tone, plus any consumer classes.
export const progress_known_classes = always(() => roots.current.every((c) => /^ds-progress ds-progress--(sm|md|lg) ds-progress--(primary|success|danger)(\s.+)?$/.test(c.trim())));
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-progress")].map((c) => {
  const r = c.getBoundingClientRect(), p = c.parentElement?.getBoundingClientRect();
  return { fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1), noInnerScroll: c.scrollWidth <= c.clientWidth + 1 };
}));
// The narrow demo is a 200px host with a percentage shown: the track gives up width, not the host.
export const progress_fits_its_parent = always(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll));
