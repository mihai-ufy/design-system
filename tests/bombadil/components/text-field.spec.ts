import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/text-field", { widths: [1280, 390] });
const fields = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield__input")].map((i) => {
  const el = i as HTMLInputElement;
  const d = el.getAttribute("aria-describedby");
  return { invalid: el.getAttribute("aria-invalid"), d, descExists: d ? !!s.document.getElementById(d) : true, named: !!(el.labels?.length || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) };
}));
export const described_by_resolves = always(() => fields.current.every((f) => f.descExists));
export const inputs_named = always(() => fields.current.every((f) => f.named));
