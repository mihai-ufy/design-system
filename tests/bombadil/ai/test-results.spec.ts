import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/test-results", { widths: [1280, 390] });
const trs = extract((s: State) => [...s.document.querySelectorAll(".ds-tr")].map((r) => {
  const filters = [...r.querySelectorAll(".ds-tr__filter")];
  const pressed = filters.filter((f) => f.getAttribute("aria-pressed") === "true");
  const active = pressed[0]?.textContent ?? "";
  const rows = [...r.querySelectorAll(".ds-tr__test")];
  const statuses = new Set(rows.map((x) => x.getAttribute("data-status")));
  const bar = r.querySelector('[role="progressbar"]');
  return { pressed: pressed.length, active, statuses: [...statuses], empty: !!r.querySelector(".ds-tr__empty"), rows: rows.length,
    now: Number(bar?.getAttribute("aria-valuenow")), expandedOk: [...r.querySelectorAll(".ds-tr__row[aria-expanded]")].every((b) => (b.getAttribute("aria-expanded") === "true") === !!b.parentElement?.querySelector(".ds-tr__error")) };
}));
export const testresults_exactly_one_filter_pressed = always(() => trs.current.every((r) => r.pressed === 1));
export const testresults_filter_limits_statuses = always(() => trs.current.every((r) => {
  const a = r.active.replace(/\d+$/, "").toLowerCase();
  return a === "all" || r.statuses.every((st) => st === a);
}));
export const testresults_never_empty_on_active_filter = always(() => trs.current.every((r) => !r.empty));
export const testresults_pass_rate_in_bounds = always(() => trs.current.every((r) => r.now >= 0 && r.now <= 100));
// Failure details aren't animated (unlike the suites): they are in the DOM exactly while their row is expanded.
export const testresults_details_match_expanded = always(() => trs.current.every((r) => r.expandedOk));
// The 200px narrow-host demo and the phone width keep every card inside its host, long words included.
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-tr")].map((c) => c.scrollWidth <= c.clientWidth + 1));
export const card_fits_its_host = always(() => fits.current.every(Boolean));
// Degenerate durations must never leak NaN or Infinity into a meta line or a row time.
const cleanText = extract((s: State) => [...s.document.querySelectorAll(".ds-tr")].map((c) => !/NaN|Infinity|undefined/.test(c.textContent ?? "")));
export const no_nan_or_infinity_text = always(() => cleanText.current.every(Boolean));
