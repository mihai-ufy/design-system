import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { focusSettles, pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/alert-dialog");
const dlg = extract((s: State) => {
  const d = [...s.document.querySelectorAll('[role="alertdialog"]')];
  const el = d[0] as HTMLElement | undefined;
  return {
    count: d.length,
    labelled: !!el && !!el.getAttribute("aria-labelledby") && !!s.document.getElementById(el.getAttribute("aria-labelledby")!),
    focusInside: !!el && el.contains(s.document.activeElement),
    buttons: el ? el.querySelectorAll("button").length : 0,
  };
});
export const at_most_one_dialog = always(() => dlg.current.count <= 1);
export const open_dialog_is_labelled = always(() => dlg.current.count === 0 || dlg.current.labelled);
export const open_dialog_traps_focus = focusSettles(() => dlg.current.count === 0 || dlg.current.focusInside);
export const open_dialog_has_two_buttons = always(() => dlg.current.count === 0 || dlg.current.buttons === 2);
