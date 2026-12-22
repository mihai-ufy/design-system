import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/sidebar", { widths: [1280, 390] });
const sb = extract((s: State) => [...s.document.querySelectorAll(".ds-sidebar-provider")].map((p) => ({
  state: p.getAttribute("data-state"),
  triggers: [...p.querySelectorAll(".ds-sidebar__trigger")].map((t) => t.getAttribute("aria-expanded")),
  sidebars: [...p.querySelectorAll("nav.ds-sidebar")].map((n) => ({ state: n.getAttribute("data-state"), coll: n.getAttribute("data-collapsible"), inert: n.hasAttribute("inert"), name: n.getAttribute("aria-label") })),
})));
export const sidebar_trigger_matches_state = always(() => sb.current.every((p) => p.triggers.every((t) => t === String(p.state === "expanded"))));
export const sidebar_state_consistent = always(() => sb.current.every((p) => p.sidebars.every((n) => n.coll === "none" ? n.state === "expanded" : n.state === p.state)));
export const sidebar_offcanvas_collapsed_is_inert = always(() => sb.current.every((p) => p.sidebars.every((n) => n.coll !== "offcanvas" || n.inert === (n.state === "collapsed"))));
export const sidebar_has_name = always(() => sb.current.every((p) => p.sidebars.every((n) => !!n.name)));
const fit = extract((s: State) => [...s.document.querySelectorAll(".ds-sidebar-provider")].map((prov) => {
  const nav = prov.querySelector("nav.ds-sidebar")!;
  const expanded = nav.getAttribute("data-state") === "expanded";
  const buttons = [...prov.querySelectorAll(".ds-sidebar__button")].map((b) => ({ over: b.scrollWidth - b.clientWidth }));
  return {
    provOver: prov.scrollWidth - prov.clientWidth,
    side: nav.getAttribute("data-side"), coll: nav.getAttribute("data-collapsible"),
    navW: nav.getBoundingClientRect().width, provW: prov.getBoundingClientRect().width,
    buttons: expanded ? buttons : [], triggers: [...prov.querySelectorAll(".ds-sidebar__trigger")].map((t) => { const r = t.getBoundingClientRect(); return { w: r.width, h: r.height }; }),
    hrefs: [...prov.querySelectorAll("a.ds-sidebar__button")].map((a) => a.getAttribute("href") ?? ""),
  };
}));
/** Only styled side/collapsible values draw, and the sidebar never exceeds its host. */
export const sidebar_known_values_fit_host = always(() => fit.current.every((f) =>
  ["left", "right"].includes(f.side ?? "") && ["offcanvas", "icon", "none"].includes(f.coll ?? "") && f.navW <= f.provW + 1 && f.provOver <= 1));
/** An expanded sidebar's buttons ellipsize instead of overflowing; the trigger keeps a 24x24px hit area. */
// Settling: a sidebar mid open/close transition is briefly narrower than its buttons' minimum content.
export const sidebar_buttons_fit = always(eventually(() => fit.current.every((f) =>
  f.buttons.every((b) => b.over <= 1) && f.triggers.every((t) => t.w >= 24 && t.h >= 24))).within(1, "seconds"));
/** No menu link is a dead or scriptable target. */
export const sidebar_links_safe = always(() => fit.current.every((f) => f.hrefs.every((h) => h.trim() && !/^(javascript|data|vbscript):/i.test(h.trim()))));
