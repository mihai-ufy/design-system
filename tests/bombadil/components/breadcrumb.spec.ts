import { always, eventually, extract } from "@antithesishq/bombadil";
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

const boxes = extract((s: State) => [...s.document.querySelectorAll("nav.ds-breadcrumb")].map((n) => {
  const rect = n.getBoundingClientRect();
  const parentRect = n.parentElement?.getBoundingClientRect();
  return {
    fitsParent: !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1),
    noInnerScroll: n.scrollWidth <= n.clientWidth + 1,
    linksTallEnough: [...n.querySelectorAll(".ds-breadcrumb__link")].every((l) => l.getBoundingClientRect().height >= 24),
  };
}));
// The long-crumb demo (a 200px container) must break inside it, and every link keeps a 24px hit area.
// Eventually: a nav can be mid-resize when the viewport width switches.
export const breadcrumb_fits_its_parent = always(eventually(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll)).within(1, "seconds"));
export const breadcrumb_links_keep_24px = always(eventually(() => boxes.current.every((x) => x.linksTallEnough)).within(1, "seconds"));
