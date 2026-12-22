import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/select", { widths: [1280, 390] });
const sel = extract((s: State) => ({
  triggers: [...s.document.querySelectorAll(".ds-select__trigger")].map((t) => ({ expanded: t.getAttribute("aria-expanded"), haspopup: t.getAttribute("aria-haspopup") })),
  listboxes: [...s.document.querySelectorAll(".ds-select__listbox")].map((l) => ({ role: l.getAttribute("role") })),
  open: [...s.document.querySelectorAll(".ds-select__trigger")].filter((t) => t.getAttribute("aria-expanded") === "true").length,
  options: [...s.document.querySelectorAll(".ds-select__item")].filter((o) => o.getAttribute("aria-selected") === "true").length,
}));
export const select_trigger_has_aria = always(() => sel.current.triggers.every((t) => t.haspopup === "listbox" && (t.expanded === "true" || t.expanded === "false")));
export const select_listbox_has_role = always(() => sel.current.listboxes.every((l) => l.role === "listbox"));
export const select_at_most_one_open = always(() => sel.current.open <= 1);
const sizes = extract((s: State) => [...s.document.querySelectorAll(".ds-select")].map((r) => ["sm", "md", "lg"].filter((z) => r.classList.contains(`ds-select--${z}`)).length));
export const select_uses_a_known_size = always(() => sizes.current.every((n) => n === 1));
const hosts = extract((s: State) => [...s.document.querySelectorAll(".ds-select")].map((r) => ({ sw: r.scrollWidth, cw: r.clientWidth })));
export const select_fits_its_host = always(() => hosts.current.every((h) => h.sw <= h.cw + 1));
const chevrons = extract((s: State) => [...s.document.querySelectorAll(".ds-select__trigger")].map((t) => {
  const icon = t.querySelector(".ds-select__icon")?.getBoundingClientRect(), tr = t.getBoundingClientRect();
  return !icon || (icon.left >= tr.left - 1 && icon.right <= tr.right + 1);
}));
export const chevron_stays_inside_trigger = always(() => chevrons.current.every(Boolean));
const panels = extract((s: State) => [...s.document.querySelectorAll(".ds-select__content")].map((c) => {
  const r = c.getBoundingClientRect(), vw = s.document.documentElement.clientWidth;
  return r.left >= -1 && r.right <= vw + 1;
}));
export const open_panel_stays_inside_viewport = always(() => panels.current.every(Boolean));
