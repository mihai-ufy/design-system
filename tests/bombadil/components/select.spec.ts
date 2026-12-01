import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/select");
const sel = extract((s: State) => ({
  triggers: [...s.document.querySelectorAll(".ds-select__trigger")].map((t) => ({ expanded: t.getAttribute("aria-expanded"), haspopup: t.getAttribute("aria-haspopup") })),
  listboxes: [...s.document.querySelectorAll(".ds-select__listbox")].map((l) => ({ role: l.getAttribute("role") })),
  open: [...s.document.querySelectorAll(".ds-select__trigger")].filter((t) => t.getAttribute("aria-expanded") === "true").length,
  options: [...s.document.querySelectorAll(".ds-select__item")].filter((o) => o.getAttribute("aria-selected") === "true").length,
}));
export const select_trigger_has_aria = always(() => sel.current.triggers.every((t) => t.haspopup === "listbox" && (t.expanded === "true" || t.expanded === "false")));
export const select_listbox_has_role = always(() => sel.current.listboxes.every((l) => l.role === "listbox"));
export const select_at_most_one_open = always(() => sel.current.open <= 1);
