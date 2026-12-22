import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/tool", { widths: [1280, 390] });
const tools = extract((s: State) => [...s.document.querySelectorAll(".ds-tool")].map((t) => {
  const tr = t.querySelector(".ds-tool__trigger");
  return { expanded: tr?.getAttribute("aria-expanded"), content: !!t.querySelector(".ds-tool__content"), name: t.querySelector(".ds-tool__name")?.textContent ?? "",
    state: t.querySelector(".ds-tool__status")?.getAttribute("data-state") ?? "", badge: t.querySelector(".ds-tool__status")?.textContent ?? "" };
}));
const LABELS: Record<string, string> = { "input-streaming": "Pending", "input-available": "Running", "approval-requested": "Awaiting approval", "output-available": "Completed", "output-error": "Error", "output-denied": "Denied", interrupted: "Interrupted" };
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const tool_expanded_matches_content = always(eventually(() => tools.current.every((t) => (t.expanded === "true") === t.content)).within(1, "seconds"));
export const tool_has_name_and_state = always(() => tools.current.every((t) => t.name.length > 0 && t.state in LABELS));
export const tool_badge_matches_state = always(() => tools.current.every((t) => t.badge === LABELS[t.state]));

// The header wraps in narrow hosts: it never overflows its host, and name/detail never collapse to nothing.
const headerFit = extract((s: State) => [...s.document.querySelectorAll(".ds-tool__trigger")].map((t) => ({
  overflow: t.scrollWidth - t.clientWidth,
  nameW: t.querySelector(".ds-tool__name")?.getBoundingClientRect().width ?? 0,
  detailW: t.querySelector(".ds-tool__detail")?.getBoundingClientRect().width ?? 0,
  hasDetail: !!t.querySelector(".ds-tool__detail"),
})));
export const tool_header_fits_host = always(() => headerFit.current.every((h) => h.overflow <= 1 && h.nameW >= 40 && (!h.hasDetail || h.detailW >= 40)));
