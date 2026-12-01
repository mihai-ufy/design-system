import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/date-picker");

const pickers = extract((s: State) => [...s.document.querySelectorAll(".ds-datepicker__trigger")].map((t) => ({
  expanded: t.getAttribute("aria-expanded"),
  popup: t.getAttribute("aria-haspopup"),
  text: t.querySelector(".ds-datepicker__text")?.textContent ?? "",
})));
const popups = extract((s: State) => ({ open: s.document.querySelectorAll(".ds-datepicker__content").length, expanded: [...s.document.querySelectorAll(".ds-datepicker__trigger[aria-expanded=true]")].length }));
export const trigger_aria_valid = always(() => pickers.current.every((p) => (p.expanded === "true" || p.expanded === "false") && p.popup === "dialog"));
export const trigger_always_shows_text = always(() => pickers.current.every((p) => p.text.trim() !== ""));
export const open_popup_has_expanded_trigger = always(() => popups.current.open <= popups.current.expanded + 1);
const natives = extract((s: State) => [...s.document.querySelectorAll(".ds-datepicker--native")].map((r) => ({
  type: r.querySelector("input.ds-datepicker__native")?.getAttribute("type"),
  faceHidden: r.querySelector(".ds-datepicker__face")?.getAttribute("aria-hidden"),
  value: (r.querySelector("input.ds-datepicker__native") as HTMLInputElement | null)?.value ?? "",
})));
export const native_is_date_input_with_hidden_face = always(() => natives.current.every((n) => n.type === "date" && n.faceHidden === "true" && /^(\d{4}-\d{2}-\d{2})?$/.test(n.value)));
