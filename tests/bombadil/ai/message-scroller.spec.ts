import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/message-scroller", { widths: [1280, 390] });
const sc = extract((s: State) => [...s.document.querySelectorAll(".ds-message-scroller")].map((w) => {
  const v = w.querySelector(".ds-message-scroller__viewport") as HTMLElement;
  const b = w.querySelector(".ds-message-scroller__button") as HTMLButtonElement;
  const atEnd = v.hasAttribute("data-at-end");
  return {
    role: v.getAttribute("role"), tab: v.getAttribute("tabindex"), label: v.getAttribute("aria-label"), atEnd,
    dist: v.scrollHeight - v.scrollTop - v.clientHeight, btnActive: b.getAttribute("data-active"), btnInert: b.hasAttribute("inert"), btnLabel: b.getAttribute("aria-label"),
    scrollable: v.scrollHeight > v.clientHeight + 1,
  };
}));
export const viewport_is_labelled_focusable_log = always(() => sc.current.every((c) => c.role === "log" && c.tab === "0" && !!c.label));
export const button_state_matches_position = always(() => sc.current.every((c) => c.btnActive === (c.atEnd ? "false" : "true") && c.btnInert === c.atEnd));
export const button_is_labelled = always(() => sc.current.every((c) => !!c.btnLabel));
export const not_at_end_means_scrolled_away = always(() => sc.current.every((c) => c.atEnd || c.scrollable));

const hostFit = extract((s: State) => [...s.document.querySelectorAll(".ds-message-scroller")].map((w) => {
  const v = w.querySelector(".ds-message-scroller__viewport") as HTMLElement;
  const content = w.querySelector(".ds-message-scroller__content") as HTMLElement;
  const box = v.getBoundingClientRect();
  const inside = (el: Element) => { const r = el.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1; };
  return {
    inWindow: w.getBoundingClientRect().left >= -1 && w.getBoundingClientRect().right <= s.window.innerWidth + 1,
    rowsInside: [...content.children].every(inside),
    rowsBreak: [...content.children].every((m) => getComputedStyle(m).overflowWrap === "anywhere" && getComputedStyle(m).minWidth === "0px"),
  };
}));
export const fits_its_host = always(() => hostFit.current.every((h) => h.inWindow && h.rowsInside && h.rowsBreak));
