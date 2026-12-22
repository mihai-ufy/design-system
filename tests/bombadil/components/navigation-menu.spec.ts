import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/navigation-menu", { widths: [1280, 390] });
const nav = extract((s: State) => {
  const root = s.document.querySelectorAll("nav.ds-navigation-menu");
  const trig = [...s.document.querySelectorAll(".ds-navigation-menu__trigger")].map((t) => {
    const panel = s.document.getElementById(t.getAttribute("aria-controls") ?? "");
    return { exp: t.getAttribute("aria-expanded"), panelFound: !!panel, panelHidden: panel ? (panel as HTMLElement).hidden : null };
  });
  return {
    labelled: [...root].every((n) => !!n.getAttribute("aria-label")?.trim()),
    hasItems: [...root].every((n) => n.querySelectorAll("li").length > 0),
    trig,
    currents: [...s.document.querySelectorAll(".ds-navigation-menu [aria-current]")].map((a) => a.getAttribute("aria-current")),
  };
});
export const nav_labelled = always(() => nav.current.labelled);
export const nav_has_items = always(() => nav.current.hasItems);
export const trigger_controls_panel = always(() => nav.current.trig.every((t) => t.panelFound));
export const expanded_matches_panel_visibility = always(() => nav.current.trig.every((t) => (t.exp === "true") === (t.panelHidden === false)));
export const aria_current_is_page = always(() => nav.current.currents.every((c) => c === "page"));

// Sanitized items: unique, non-blank values; every link has a safe href (a dead or scriptable one draws nothing);
// panel ids unique, and an open panel stays inside the viewport (it anchors to the inline-end near the edge).
const clean = extract((s: State) => {
  // Values repeat across the page's several demos, so uniqueness is per nav, not global.
  const navValues = [...s.document.querySelectorAll("nav.ds-navigation-menu")].map((n) =>
    [...n.querySelectorAll("[data-value]")].map((e) => e.getAttribute("data-value") ?? ""));
  const hrefs = [...s.document.querySelectorAll(".ds-navigation-menu__link")].map((a) => a.getAttribute("href"));
  const panelIds = [...s.document.querySelectorAll(".ds-navigation-menu__panel")].map((p) => p.id);
  const open = [...s.document.querySelectorAll(".ds-navigation-menu__panel")].filter((p) => !(p as HTMLElement).hidden)
    .map((p) => { const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, vw: s.window.innerWidth }; });
  return { navValues, hrefs, panelIds, open };
});
export const values_unique_and_nonblank = always(() => clean.current.navValues.every((vs) => vs.every((v) => v.trim()) && new Set(vs).size === vs.length));
export const links_have_safe_href = always(() => clean.current.hrefs.every((h) => !!h && !/^(javascript|data|vbscript):/i.test(h)));
export const panel_ids_unique = always(() => new Set(clean.current.panelIds).size === clean.current.panelIds.length);
export const open_panel_inside_viewport = always(() => clean.current.open.every((p) => p.left >= -1 && p.right <= p.vw + 1));
