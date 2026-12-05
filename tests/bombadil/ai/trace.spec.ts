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
