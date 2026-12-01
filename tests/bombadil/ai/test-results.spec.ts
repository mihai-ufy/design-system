import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/test-results");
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
export const testresults_details_match_expanded = always(() => trs.current.every((r) => r.expandedOk));
