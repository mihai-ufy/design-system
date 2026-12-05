import { always, extract } from "@antithesishq/bombadil";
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
