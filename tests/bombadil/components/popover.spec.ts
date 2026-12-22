import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop, tablet and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/popover", { widths: [1280, 600, 390] });
// Only on this page: Bombadil follows links, and other pages open `.ds-popover` content from other triggers (the
// AI Context card on Home).
const pop = extract((s: State) => {
  if (s.window.location.hash !== "#/components/popover") return { trig: [], open: 0, openRoles: [], openLabelled: true, closeNamed: true, expandedCount: 0 };
  // Every Popover trigger, also those with a triggerClass (the props tables' info buttons).
  const trig = [...s.document.querySelectorAll('button[aria-haspopup="dialog"]')];
  // Open ones: a popover animating out (data-closed) already has a collapsed trigger.
  const content = [...s.document.querySelectorAll(".ds-popover:not([data-closed])")];
  return {
    trig: trig.map((t) => t.getAttribute("aria-expanded")),
    open: content.length,
    openRoles: content.map((c) => c.getAttribute("role")),
    openLabelled: content.every((c) => !c.querySelector(".ds-popover__title") || !!c.getAttribute("aria-labelledby")),
    closeNamed: [...s.document.querySelectorAll(".ds-popover__close")].every((c) => !!c.getAttribute("aria-label")),
    expandedCount: trig.filter((t) => t.getAttribute("aria-expanded") === "true").length,
    // A panel breaks long words instead of spilling, and stays inside the window (min/max-width are viewport-capped).
    // The arrow sticks out of the panel by design, so inner overflow is checked on the body, not the panel.
    fits: content.every((c) => { const body = c.querySelector(".ds-popover__body");
      return (!body || body.scrollWidth <= body.clientWidth + 1) && c.getBoundingClientRect().right <= s.window.innerWidth + 1 && c.getBoundingClientRect().left >= -1; }),
    // An untitled panel pushes its first row below the close button.
    untitledClear: content.every((c) => {
      const close = c.querySelector(".ds-popover__close")?.getBoundingClientRect();
      const first = c.querySelector(".ds-popover__body > *")?.getBoundingClientRect();
      return !close || !first || first.top >= close.bottom - 1;
    }),
  };
});
export const trigger_expanded_valid = always(() => pop.current.trig.every((e) => e === "true" || e === "false"));
export const popover_has_dialog_role = always(() => pop.current.openRoles.every((r) => r === "dialog"));
export const popover_labelled_by_title = always(() => pop.current.openLabelled);
export const close_buttons_named = always(() => pop.current.closeNamed);
export const open_popover_implies_expanded_trigger = always(() => pop.current.open === 0 || pop.current.expandedCount > 0);
export const popover_fits_viewport = always(() => pop.current.fits);
export const untitled_popover_clears_close = always(() => pop.current.untitledClear);
