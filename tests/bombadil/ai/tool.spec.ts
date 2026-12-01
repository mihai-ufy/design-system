import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/tool");
const tools = extract((s: State) => [...s.document.querySelectorAll(".ds-tool")].map((t) => {
  const tr = t.querySelector(".ds-tool__trigger");
  return { expanded: tr?.getAttribute("aria-expanded"), content: !!t.querySelector(".ds-tool__content"), name: t.querySelector(".ds-tool__name")?.textContent ?? "",
    state: t.querySelector(".ds-tool__status")?.getAttribute("data-state") ?? "", badge: t.querySelector(".ds-tool__status")?.textContent ?? "" };
}));
const LABELS: Record<string, string> = { "input-streaming": "Pending", "input-available": "Running", "approval-requested": "Awaiting approval", "output-available": "Completed", "output-error": "Error", "output-denied": "Denied" };
export const tool_expanded_matches_content = always(() => tools.current.every((t) => (t.expanded === "true") === t.content));
export const tool_has_name_and_state = always(() => tools.current.every((t) => t.name.length > 0 && t.state in LABELS));
export const tool_badge_matches_state = always(() => tools.current.every((t) => t.badge.includes(LABELS[t.state])));
