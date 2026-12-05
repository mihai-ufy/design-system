import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/field", { widths: [1280, 390] });
const fields = extract((s: State) => [...s.document.querySelectorAll(".ds-formfield")].map((f) => {
  const label = f.querySelector("label.ds-formfield__label");
  const target = label?.getAttribute("for");
  const ctl = target ? f.querySelector(`[id="${target}"]`) : null;
  const err = f.querySelector(".ds-formfield__error");
  return { hasCtl: !!ctl, invalid: f.classList.contains("ds-formfield--invalid"), hasErr: !!err, ariaInvalid: ctl?.getAttribute("aria-invalid") ?? null, describes: !err || (ctl?.getAttribute("aria-describedby") ?? "").split(" ").includes(err.id) };
}));
export const label_targets_control = always(() => fields.current.every((f) => f.hasCtl));
export const error_marks_control_invalid = always(() => fields.current.every((f) => f.hasErr ? f.ariaInvalid === "true" && f.invalid && f.describes : true));
