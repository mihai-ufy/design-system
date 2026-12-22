import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/subagent", { widths: [1280, 390] });
const agents = extract((s: State) => [...s.document.querySelectorAll(".ds-subagent")].map((a) => {
  const trigger = a.querySelector(".ds-subagent__trigger");
  return {
    cls: a.className,
    expanded: trigger?.getAttribute("aria-expanded"),
    content: !!a.querySelector(".ds-subagent__content"),
    name: a.querySelector(".ds-subagent__name")?.textContent ?? "",
    badge: a.querySelector(".ds-badge")?.textContent ?? "",
    meta: a.querySelector(".ds-subagent__meta")?.textContent ?? "",
    tools: a.querySelectorAll(".ds-subagent__tool").length,
    rect: (() => { const r = a.getBoundingClientRect(); return { left: r.left, right: r.right, view: s.window.innerWidth }; })(),
  };
}));
const LABELS: Record<string, string> = { pending: "Pending", running: "Running", completed: "Completed", error: "Error" };
// The only status classes the stylesheet knows, each with its matching badge text.
export const subagent_status_known = always(() => agents.current.every((a) => {
  const status = ["pending", "running", "completed", "error"].find((k) => a.cls.includes(`ds-subagent--${k}`));
  return !!status && a.badge === LABELS[status];
}));
export const subagent_has_name = always(() => agents.current.every((a) => a.name.trim().length > 0));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const subagent_expanded_matches_content = always(eventually(() => agents.current.every((a) => (a.expanded === "true") === a.content)).within(1, "seconds"));
export const subagent_meta_is_sane = always(() => agents.current.every((a) =>
  !/NaN|Infinity|-\\d/.test(a.meta) && !/\\s{2,}/.test(a.meta)));
export const subagent_inside_viewport = always(() => agents.current.every((a) => a.rect.left >= -1 && a.rect.right <= a.rect.view + 1));
export const subagent_tool_count_matches_meta = always(() => agents.current.every((a) => {
  if (a.expanded !== "true" || a.tools === 0) return true;
  return a.meta.includes(`${a.tools} tool call`);
}));
