import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore, focusSettles } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/drawer", { widths: [1280, 600, 390] });

const drawers = extract((s: State) => [...s.document.querySelectorAll(".ds-drawer")].map((d) => {
  const ref = (attr: string) => { const id = d.getAttribute(attr); return !!id && !!s.document.getElementById(id)?.textContent?.trim(); };
  return {
    role: d.getAttribute("role"),
    labelled: ref("aria-labelledby"),
    side: /ds-drawer--(left|right|bottom)/.test(d.className),
    focusInside: d.contains(s.document.activeElement),
    close: !!d.querySelector(".ds-modal__close[aria-label]"),
  };
}));
export const open_drawer_is_labelled_dialog = always(() => drawers.current.every((d) => d.role === "dialog" && d.labelled && d.side && d.close));
export const open_drawer_traps_focus = focusSettles(() => drawers.current.every((d) => d.focusInside));
