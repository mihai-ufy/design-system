import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore, focusSettles } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/drawer", { widths: [1280, 600, 390] });

const drawers = extract((s: State) => [...s.document.querySelectorAll(".ds-drawer")].map((d) => {
  const ref = (attr: string) => { const id = d.getAttribute(attr); return !!id && !!s.document.getElementById(id)?.textContent?.trim(); };
  const fits = (el: Element | null) => !el || (el as HTMLElement).scrollWidth <= (el as HTMLElement).clientWidth + 1;
  const r = d.getBoundingClientRect();
  return {
    role: d.getAttribute("role"),
    labelled: ref("aria-labelledby"),
    side: /ds-drawer--(left|right|bottom)/.test(d.className),
    focusInside: d.contains(s.document.activeElement),
    close: !!d.querySelector(".ds-modal__close[aria-label]"),
    // The long-content demo: header, body and actions must break/wrap inside the panel, not paint past it
    // or sideways-scroll, and the panel itself stays within the window.
    inside: r.left >= 0 && r.right <= s.window.innerWidth + 1,
    noInnerOverflow: fits(d.querySelector(".ds-drawer__header")) && fits(d.querySelector(".ds-drawer__body")) && fits(d.querySelector(".ds-drawer__actions")),
  };
}));
export const open_drawer_is_labelled_dialog = always(() => drawers.current.every((d) => d.role === "dialog" && d.labelled && d.side && d.close));
export const open_drawer_traps_focus = focusSettles(() => drawers.current.every((d) => d.focusInside));
// Eventually: the panel slides in from off-screen (and out on close), so the rect is outside the window
// for the first frames; a drawer that stays past the edge or scrolls sideways past 1s fails.
export const drawer_content_stays_inside_the_panel = always(eventually(() => drawers.current.every((d) => d.inside && d.noInnerOverflow)).within(1, "seconds"));
