import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/label", { widths: [1280, 390] });
const labels = extract((s: State) => [...s.document.querySelectorAll("label.ds-label")].map((l) => {
  const f = l.getAttribute("for");
  return { for: f, resolves: f ? !!s.document.getElementById(f) : true, star: [...l.querySelectorAll(".ds-label__required")].every((r) => r.getAttribute("aria-hidden") === "true"), cls: l.className };
}));
export const label_for_resolves = always(() => labels.current.every((l) => l.resolves));
export const required_marker_hidden_from_at = always(() => labels.current.every((l) => l.star));
export const label_class_clean = always(() => labels.current.every((l) => !/undefined|null/.test(l.cls) && l.cls === l.cls.trim()));
const boxes = extract((s: State) => [...s.document.querySelectorAll("label.ds-label")].map((l) => {
  const r = l.getBoundingClientRect(), p = l.parentElement?.getBoundingClientRect();
  return { fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1), noInnerScroll: l.scrollWidth <= l.clientWidth + 1 };
}));
// The narrow-hosts demo is a 160px host: a long unbreakable label must break inside it, not push past it.
export const label_fits_its_parent = always(() => boxes.current.every((x) => x.fitsParent && x.noInnerScroll));
