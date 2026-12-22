import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore, focusSettles } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/alert-dialog", { widths: [1280, 600, 390] });
const dlg = extract((s: State) => {
  // Open ones: a dialog animating out (data-closed) has already given focus back.
  const d = [...s.document.querySelectorAll('[role="alertdialog"]:not([data-closed])')];
  const el = d[0] as HTMLElement | undefined;
  const describedBy = el?.getAttribute("aria-describedby");
  return {
    count: d.length,
    labelled: !!el && !!el.getAttribute("aria-labelledby") && !!s.document.getElementById(el.getAttribute("aria-labelledby")!),
    focusInside: !!el && el.contains(s.document.activeElement),
    buttons: el ? el.querySelectorAll("button").length : 0,
    // A whitespace/boolean description used to render an empty <p> named by aria-describedby.
    describedByText: !describedBy || (s.document.getElementById(describedBy)?.textContent.trim().length ?? 0) > 0,
    // Declared max-width: 440px (border-box now): the content-box panel measured 482px.
    width: el ? el.getBoundingClientRect().width : 0,
  };
});
export const at_most_one_dialog = always(() => dlg.current.count <= 1);
export const open_dialog_is_labelled = always(() => dlg.current.count === 0 || dlg.current.labelled);
export const open_dialog_traps_focus = focusSettles(() => dlg.current.count === 0 || dlg.current.focusInside);
export const open_dialog_has_two_buttons = always(() => dlg.current.count === 0 || dlg.current.buttons === 2);

export const open_dialog_describedby_has_text = always(() => dlg.current.count === 0 || dlg.current.describedByText);
export const open_dialog_fits_declared_width = always(() => dlg.current.count === 0 || dlg.current.width <= 441);
