import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/sources", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const ss = extract((s: State) => [...s.document.querySelectorAll(".ds-sources")].map((r) => ({
  expanded: r.querySelector(".ds-sources__trigger")?.getAttribute("aria-expanded"),
  label: r.querySelector(".ds-sources__trigger")?.textContent?.trim() ?? "",
  links: [...r.querySelectorAll(".ds-sources__link")].map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target") })),
})));
export const sources_links_safe = always(() => ss.current.every((x) => x.links.every((l) => !!l.href?.trim() && !/^(javascript|data|vbscript):/i.test(l.href.trim()) && l.target === "_blank" && (l.rel ?? "").includes("noopener"))));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const sources_links_only_when_expanded = always(eventually(() => ss.current.every((x) => x.expanded === "true" || x.links.length === 0)).within(1, "seconds"));
// The label is always a whole, non-negative count with the singular only for 1.
export const sources_label_is_a_clean_count = always(() => ss.current.every((x) => {
  const m = /^Used (\d+) sources?$/.exec(x.label);
  return !!m && (Number(m[1]) === 1) === x.label.endsWith(" source");
}));
// The trigger counts the links actually drawn, once the closing animation has settled.
export const sources_count_matches_links = always(eventually(() => ss.current.every((x) => x.expanded !== "true" || Number(/^Used (\d+)/.exec(x.label)?.[1]) === x.links.length)).within(1, "seconds"));
// A link never paints past its Sources root, at either width.
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-sources")].map((r) => {
  const root = r.getBoundingClientRect();
  return [...r.querySelectorAll(".ds-sources__link")].every((a) => {
    const b = a.getBoundingClientRect();
    return b.left >= root.left - 1 && b.right <= root.right + 1;
  });
}));
export const sources_links_inside_root = always(() => fits.current.every(Boolean));
