import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/breadcrumb", { widths: [1280, 390] });
const bc = extract((s: State) => [...s.document.querySelectorAll("nav.ds-breadcrumb")].map((n) => ({
  label: !!n.getAttribute("aria-label"),
  current: n.querySelectorAll("[aria-current='page']").length,
  badChildren: [...n.querySelectorAll("ol.ds-breadcrumb__list > *")].filter((c) => c.tagName !== "LI").length,
  linksWithoutHref: [...n.querySelectorAll("a.ds-breadcrumb__link")].filter((a) => !a.getAttribute("href")).length,
  seps: [...n.querySelectorAll(".ds-breadcrumb__separator")].every((x) => x.getAttribute("aria-hidden") === "true"),
})));
export const nav_is_labelled = always(() => bc.current.every((n) => n.label));
export const at_most_one_current_page = always(() => bc.current.every((n) => n.current <= 1));
export const list_children_are_items = always(() => bc.current.every((n) => n.badChildren === 0));
export const links_have_href = always(() => bc.current.every((n) => n.linksWithoutHref === 0));
export const separators_hidden = always(() => bc.current.every((n) => n.seps));
