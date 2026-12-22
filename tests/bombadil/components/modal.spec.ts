import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore, focusSettles } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/modal", { widths: [1280, 600, 390] });
const dlg = extract((s: State) => {
  // Open ones: a modal animating out (data-closed) is on its way, while focus has gone back to its trigger.
  const ds = [...s.document.querySelectorAll(".ds-modal:not([data-closed])")];
  const a = s.document.activeElement;
  return {
    n: ds.length,
    labelled: ds.every((d) => d.getAttribute("role") === "dialog" && !!d.getAttribute("aria-labelledby") && !!s.document.getElementById(d.getAttribute("aria-labelledby")!)),
    focusInside: ds.length === 0 || ds.some((d) => d.contains(a)),
    closeNamed: [...s.document.querySelectorAll(".ds-modal__close")].every((c) => !!c.getAttribute("aria-label")),
    knownSize: ds.every((d) => ["ds-modal--sm", "ds-modal--md", "ds-modal--lg"].some((c) => d.classList.contains(c)) && !/undefined|null|^\d/.test(d.className)),
    titleNonBlank: [...s.document.querySelectorAll(".ds-modal__title")].every((t) => t.textContent?.trim()),
    describedNonBlank: ds.every((d) => { const id = d.getAttribute("aria-describedby"); return !id || !!s.document.getElementById(id)?.textContent?.trim(); }),
    actionsInside: ds.every((d) => { const a = d.querySelector(".ds-modal__actions"); return !a || a.getBoundingClientRect().right <= d.getBoundingClientRect().right + 0.5; }),
  };
});
export const modal_labelled = always(() => dlg.current.labelled);
export const modal_has_focus_inside_when_open = focusSettles(() => dlg.current.focusInside);
export const close_buttons_named = always(() => dlg.current.closeNamed);
export const at_most_one_modal = always(() => dlg.current.n <= 1);
export const modal_size_known = always(() => dlg.current.knownSize);
export const modal_title_non_blank = always(() => dlg.current.titleNonBlank);
export const modal_description_non_blank = always(() => dlg.current.describedNonBlank);
export const modal_actions_inside_panel = always(() => dlg.current.actionsInside);
