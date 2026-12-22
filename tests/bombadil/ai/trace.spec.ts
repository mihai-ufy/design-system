import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/trace", { widths: [1280, 390] });
const traces = extract((s: State) => ({
  collapsibles: [...s.document.querySelectorAll(".ds-trace__trigger")].map((t) => {
    const content = t.closest(".ds-trace__collapsible")?.querySelector(".ds-trace__content") as HTMLElement | null;
    return { expanded: t.getAttribute("aria-expanded"), shown: !!content && !content.hidden };
  }),
  links: [...s.document.querySelectorAll("a.ds-trace__link")].map((a) => ({ target: a.getAttribute("target"), rel: a.getAttribute("rel") ?? "", sr: !!a.querySelector(".ds-trace__sr") })),
  lines: [...s.document.querySelectorAll(".ds-trace__line")].map((l) => ({ status: l.getAttribute("data-status"), busy: l.getAttribute("aria-busy") })),
}));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const trace_expanded_matches_content = always(eventually(() => traces.current.collapsibles.every((c) => (c.expanded === "true") === c.shown)).within(1, "seconds"));
export const trace_external_links_safe = always(() => traces.current.links.every((l) => l.target !== "_blank" || (l.rel.includes("noopener") && l.sr)));
export const trace_busy_only_when_running = always(() => traces.current.lines.every((l) => (l.busy === "true") === (l.status === "running")));
export const trace_status_is_known = always(() => traces.current.lines.every((l) => l.status === null || ["running", "error", "pending"].includes(l.status)));

const geometry = extract((s: State) => ({
  lines: [...s.document.querySelectorAll(".ds-trace__line")].map((l) => ({ scroll: (l as HTMLElement).scrollWidth, client: (l as HTMLElement).clientWidth })),
  // Only visible controls count: a trigger inside a panel still animating closed measures 0px.
  hits: [...s.document.querySelectorAll(".ds-trace__trigger, a.ds-trace__link")]
    .filter((e) => e.checkVisibility()) .map((e) => (e as HTMLElement).offsetHeight),
}));
/** No row scrolls past its own box, in a 160px host as well as at full width. */
export const trace_lines_fit = always(() => geometry.current.lines.every((l) => l.scroll <= l.client));
/** Triggers and links keep a 24px hit area. */
export const trace_hits_are_24px = always(() => geometry.current.hits.every((h) => h >= 24));
