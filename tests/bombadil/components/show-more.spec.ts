import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/show-more", { widths: [1280, 390] });
const sm = extract((s: State) => [...s.document.querySelectorAll(".ds-showmore")].map((e) => {
  const b = e.querySelector(".ds-showmore__toggle");
  const c = e.querySelector(".ds-showmore__content");
  const r = b?.getBoundingClientRect();
  return { open: e.classList.contains("ds-showmore--open"), expanded: b?.getAttribute("aria-expanded"), controls: b?.getAttribute("aria-controls"), contentId: c?.id, type: b?.getAttribute("type"),
    h: r ? Math.round(r.height) : 0, w: r?.width ?? 0, parentW: e.getBoundingClientRect().width, overflow: b ? b.scrollWidth - b.clientWidth : 0,
    text: (b?.textContent ?? "").trim(), fade: c ? parseFloat(getComputedStyle(c, "::after").height) || 0 : 0, clamp: c ? parseFloat(getComputedStyle(c).maxHeight) || Infinity : Infinity };
}));
export const showmore_aria_matches_state = always(() => sm.current.every((e) => e.expanded === String(e.open)));
export const showmore_controls_content = always(() => sm.current.every((e) => !!e.contentId && e.controls === e.contentId && e.type === "button"));
// The toggle is a named 24px-high hit strip that stays inside its host, and the fade stays within half the clamp.
export const showmore_toggle_fits = always(() => sm.current.every((e) => e.h >= 24 && e.text.length > 0 && e.w <= e.parentW + 1 && e.overflow <= 1 && e.fade <= Math.min(28, e.clamp / 2) + 1));
