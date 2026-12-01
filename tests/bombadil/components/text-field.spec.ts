import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/text-field");
const fields = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield__input")].map((i) => {
  const el = i as HTMLInputElement;
  const d = el.getAttribute("aria-describedby");
  return { invalid: el.getAttribute("aria-invalid"), d, descExists: d ? !!s.document.getElementById(d) : true, named: !!(el.labels?.length || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) };
}));
export const described_by_resolves = always(() => fields.current.every((f) => f.descExists));
export const inputs_named = always(() => fields.current.every((f) => f.named));
const ids = extract((s: State) => { const a = [...s.document.querySelectorAll("[id]")].map((e) => e.id); return a.length - new Set(a).size; });
export const no_duplicate_ids = always(() => ids.current === 0);
