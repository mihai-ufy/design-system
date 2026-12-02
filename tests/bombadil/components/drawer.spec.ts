import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { focusSettles, pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/drawer");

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
