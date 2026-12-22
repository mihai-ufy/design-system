import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/terminal", { widths: [1280, 390] });
const terms = extract((s: State) => [...s.document.querySelectorAll(".ds-terminal")].map((t) => {
  const log = t.querySelector('[role="log"]') as HTMLElement | null;
  const header = t.querySelector(".ds-terminal__header") as HTMLElement | null;
  const badge = t.querySelector(".ds-badge") as HTMLElement | null;
  const out = (log?.textContent ?? "").trim();
  const copy = t.querySelector('[aria-label="Copy output"]') as HTMLButtonElement | null;
  const clear = t.querySelector('[aria-label="Clear output"]') as HTMLButtonElement | null;
  return { hasLog: !!log, name: log?.getAttribute("aria-label"), tab: log?.getAttribute("tabindex"), empty: out === "No output yet." || out === "",
    copyDisabled: copy?.disabled ?? null, clearDisabled: clear ? clear.getAttribute("aria-disabled") === "true" : null, escapes: out.includes("\u001b"), maxH: log?.style.maxHeight ?? "",
    headerFits: header ? header.scrollWidth <= header.clientWidth + 1 : null, badgeH: badge ? Math.round(badge.getBoundingClientRect().height) : null };
}));
export const terminal_log_named_and_focusable = always(() => terms.current.every((t) => t.hasLog && !!t.name && t.tab === "0"));
export const terminal_no_raw_escape_codes = always(() => terms.current.every((t) => !t.escapes));
// Clear is aria-disabled (it empties the output, and stays focused); Copy is disabled.
export const terminal_buttons_disabled_when_empty = always(() => terms.current.every((t) => (t.copyDisabled === null || t.copyDisabled === t.empty) && (t.clearDisabled === null || t.clearDisabled === t.empty)));
// The header wraps instead of crushing the Running badge (45x100px, "Running" letter-by-letter, before the fix).
export const terminal_header_fits_and_badge_uncrushed = always(() => terms.current.every((t) => t.headerFits !== false && (t.badgeH === null || (t.badgeH >= 1 && t.badgeH <= 32))));
