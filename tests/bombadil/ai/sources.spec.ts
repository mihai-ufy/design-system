import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/sources");
const ss = extract((s: State) => [...s.document.querySelectorAll(".ds-sources")].map((r) => ({
  expanded: r.querySelector(".ds-sources__trigger")?.getAttribute("aria-expanded"),
  links: [...r.querySelectorAll(".ds-sources__link")].map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target") })),
})));
export const sources_links_safe = always(() => ss.current.every((x) => x.links.every((l) => !!l.href && l.target === "_blank" && (l.rel ?? "").includes("noopener"))));
export const sources_links_only_when_expanded = always(() => ss.current.every((x) => x.expanded === "true" || x.links.length === 0));
