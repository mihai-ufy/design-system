import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/popover");
// Only on this page: Bombadil follows links, and other pages open `.ds-popover` content from other triggers (the
// AI Context card on Home).
const pop = extract((s: State) => {
  if (s.window.location.hash !== "#/components/popover") return { trig: [], open: 0, openRoles: [], openLabelled: true, closeNamed: true, expandedCount: 0 };
  const trig = [...s.document.querySelectorAll("button.ds-popover__trigger")];
  const content = [...s.document.querySelectorAll(".ds-popover")];
  return {
    trig: trig.map((t) => t.getAttribute("aria-expanded")),
    open: content.length,
    openRoles: content.map((c) => c.getAttribute("role")),
    openLabelled: content.every((c) => !c.querySelector(".ds-popover__title") || !!c.getAttribute("aria-labelledby")),
    closeNamed: [...s.document.querySelectorAll(".ds-popover__close")].every((c) => !!c.getAttribute("aria-label")),
    expandedCount: trig.filter((t) => t.getAttribute("aria-expanded") === "true").length,
  };
});
export const trigger_expanded_valid = always(() => pop.current.trig.every((e) => e === "true" || e === "false"));
export const popover_has_dialog_role = always(() => pop.current.openRoles.every((r) => r === "dialog"));
export const popover_labelled_by_title = always(() => pop.current.openLabelled);
export const close_buttons_named = always(() => pop.current.closeNamed);
export const open_popover_implies_expanded_trigger = always(() => pop.current.open === 0 || pop.current.expandedCount > 0);
