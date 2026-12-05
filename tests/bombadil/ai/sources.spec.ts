import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/sources", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const ss = extract((s: State) => [...s.document.querySelectorAll(".ds-sources")].map((r) => ({
  expanded: r.querySelector(".ds-sources__trigger")?.getAttribute("aria-expanded"),
  links: [...r.querySelectorAll(".ds-sources__link")].map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target") })),
})));
export const sources_links_safe = always(() => ss.current.every((x) => x.links.every((l) => !!l.href && l.target === "_blank" && (l.rel ?? "").includes("noopener"))));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const sources_links_only_when_expanded = always(eventually(() => ss.current.every((x) => x.expanded === "true" || x.links.length === 0)).within(1, "seconds"));
