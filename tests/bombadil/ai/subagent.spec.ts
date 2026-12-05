import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/subagent", { widths: [1280, 390] });
const subs = extract((s: State) => [...s.document.querySelectorAll(".ds-subagent")].map((r) => {
  const t = r.querySelector(".ds-subagent__trigger");
  return { expanded: t?.getAttribute("aria-expanded"), name: t?.querySelector(".ds-subagent__name")?.textContent ?? "",
    cls: r.className, badge: t?.textContent ?? "", tools: r.querySelectorAll(".ds-subagent__tool").length,
    meta: t?.querySelector(".ds-subagent__meta")?.textContent ?? "" };
}));
export const subagent_has_name = always(() => subs.current.every((x) => x.name.length > 0));
export const subagent_status_class_matches_badge = always(() => subs.current.every((x) => {
  const m = /ds-subagent--(pending|running|completed|error)/.exec(x.cls);
  const label = { pending: "Pending", running: "Running", completed: "Completed", error: "Error" }[m![1] as "pending"];
  return x.badge.includes(label);
}));
export const subagent_tool_count_matches_meta = always(() => subs.current.every((x) => {
  if (x.expanded !== "true" || x.tools === 0) return true;
  return x.meta.includes(`${x.tools} tool call`);
}));
