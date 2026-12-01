import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/navigation-menu");
const nav = extract((s: State) => {
  const root = s.document.querySelectorAll("nav.ds-navigation-menu");
  const trig = [...s.document.querySelectorAll(".ds-navigation-menu__trigger")].map((t) => {
    const panel = s.document.getElementById(t.getAttribute("aria-controls") ?? "");
    return { exp: t.getAttribute("aria-expanded"), panelFound: !!panel, panelHidden: panel ? (panel as HTMLElement).hidden : null };
  });
  return {
    labelled: [...root].every((n) => !!n.getAttribute("aria-label")),
    trig,
    currents: [...s.document.querySelectorAll(".ds-navigation-menu [aria-current]")].map((a) => a.getAttribute("aria-current")),
  };
});
export const nav_labelled = always(() => nav.current.labelled);
export const trigger_controls_panel = always(() => nav.current.trig.every((t) => t.panelFound));
export const expanded_matches_panel_visibility = always(() => nav.current.trig.every((t) => (t.exp === "true") === (t.panelHidden === false)));
export const aria_current_is_page = always(() => nav.current.currents.every((c) => c === "page"));
