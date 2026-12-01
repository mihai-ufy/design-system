import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/task");
const tasks = extract((s: State) => [...s.document.querySelectorAll(".ds-task")].map((t) => ({
  expanded: t.querySelector(".ds-task__trigger")?.getAttribute("aria-expanded"),
  content: !!t.querySelector(".ds-task__content"),
  title: t.querySelector(".ds-task__title")?.textContent ?? "",
  statusLabelled: [...t.querySelectorAll(".ds-task__status")].every((x) => x.getAttribute("data-status") === "running" || !!x.querySelector("[aria-label]")),
})));
export const task_expanded_matches_content = always(() => tasks.current.every((t) => (t.expanded === "true") === t.content));
export const task_has_title = always(() => tasks.current.every((t) => t.title.length > 0));
export const task_status_icons_labelled = always(() => tasks.current.every((t) => t.statusLabelled));
