import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/task", { widths: [1280, 390] });
const tasks = extract((s: State) => [...s.document.querySelectorAll(".ds-task")].map((t) => ({
  expanded: t.querySelector(".ds-task__trigger")?.getAttribute("aria-expanded"),
  content: !!t.querySelector(".ds-task__content"),
  title: t.querySelector(".ds-task__title")?.textContent ?? "",
  // Every status icon has a label, the running spinner too ("In progress").
  statusLabelled: [...t.querySelectorAll(".ds-task__status")].every((x) => !!x.querySelector("[aria-label]")),
  // A task never scrolls sideways inside its host, and the title keeps a readable width (at 160px it used to be 4px).
  fitsHost: t.scrollWidth <= t.clientWidth + 1 && (t.querySelector(".ds-task__title")?.clientWidth ?? 0) >= 40,
  statuses: [...t.querySelectorAll(".ds-task__status")].map((x) => x.getAttribute("data-status") ?? ""),
})));
// Content stays mounted while it animates closed: it follows aria-expanded within a second.
export const task_expanded_matches_content = always(eventually(() => tasks.current.every((t) => (t.expanded === "true") === t.content)).within(1, "seconds"));
export const task_has_title = always(() => tasks.current.every((t) => t.title.length > 0));
export const task_status_icons_labelled = always(() => tasks.current.every((t) => t.statusLabelled));
export const task_fits_host = always(() => tasks.current.every((t) => t.fitsHost));
// Only the four known statuses draw: an unknown one used to leave an empty icon and an unstyled class.
const KNOWN_STATUSES = ["pending", "running", "done", "error"];
export const task_statuses_known = always(() => tasks.current.every((t) => t.statuses.every((s) => KNOWN_STATUSES.includes(s))));
// Every step says its status to screen readers (color and the dashed timeline only show it), matching its class.
const said: Record<string, string> = { pending: "(Pending)", running: "(In progress)", done: "(Completed)", error: "(Failed)" };
const steps = extract((s: State) => [...s.document.querySelectorAll(".ds-task__item")].map((li) => ({
  status: [...li.classList].find((c) => c.startsWith("ds-task__item--"))?.slice("ds-task__item--".length) ?? "",
  said: li.querySelector(".ds-task__sr")?.textContent?.trim() ?? "",
  current: li.getAttribute("aria-current"),
})));
export const task_steps_say_status = always(() => steps.current.every((t) => t.said === said[t.status] && (t.current === "step") === (t.status === "running")));
// Step and meta text stays readable (WCAG AA, 4.5:1) against what is behind it, opacity included: pending steps used to
// fade to 2.4:1 and error steps were #ef4444 (3.8:1). Lists the text that falls short.
const unreadable = extract((s: State) => {
  const rgba = (c: string) => {
    const m = /^rgba?\(([^)]+)\)$/.exec(c.trim());
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [r, g, b, a];
  };
  const lum = (c: number[]) => {
    const f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const behind = (e: Element | null) => {
    for (; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) return c; }
    return [255, 255, 255, 1];
  };
  const low: string[] = [];
  for (const el of s.document.querySelectorAll(".ds-task__item, .ds-task__meta")) {
    if (!(el as HTMLElement).checkVisibility()) continue;
    const cs = getComputedStyle(el), fg = rgba(cs.color), bg = behind(el.parentElement);
    if (!fg) continue;
    const a = fg[3] * Number(cs.opacity);
    const seen = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
    const [hi, lo] = [lum(seen), lum(bg)].sort((x, y) => y - x);
    const ratio = (hi + 0.05) / (lo + 0.05);
    if (ratio < 4.5) low.push(`${ratio.toFixed(2)}:1 "${(el.textContent ?? "").trim().slice(0, 32)}"`);
  }
  return low;
});
export const task_text_readable = always(() => unreadable.current.length === 0);
