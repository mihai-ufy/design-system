import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/terminal");
const terms = extract((s: State) => [...s.document.querySelectorAll(".ds-terminal")].map((t) => {
  const log = t.querySelector('[role="log"]') as HTMLElement | null;
  const out = (log?.textContent ?? "").trim();
  const copy = t.querySelector('[aria-label="Copy output"]') as HTMLButtonElement | null;
  const clear = t.querySelector('[aria-label="Clear output"]') as HTMLButtonElement | null;
  return { hasLog: !!log, name: log?.getAttribute("aria-label"), tab: log?.getAttribute("tabindex"), empty: out === "No output yet." || out === "",
    copyDisabled: copy?.disabled ?? null, clearDisabled: clear?.disabled ?? null, escapes: out.includes("\u001b"), maxH: log?.style.maxHeight ?? "" };
}));
export const terminal_log_named_and_focusable = always(() => terms.current.every((t) => t.hasLog && !!t.name && t.tab === "0"));
export const terminal_no_raw_escape_codes = always(() => terms.current.every((t) => !t.escapes));
export const terminal_buttons_disabled_when_empty = always(() => terms.current.every((t) => (t.copyDisabled === null || t.copyDisabled === t.empty) && (t.clearDisabled === null || t.clearDisabled === t.empty)));
