import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/stack-trace");
const sts = extract((s: State) => [...s.document.querySelectorAll(".ds-stacktrace")].map((r) => {
  const t = r.querySelector(".ds-stacktrace__toggle");
  const ctl = t?.getAttribute("aria-controls") ?? "";
  const hidden = r.querySelector(".ds-stacktrace__filter")?.textContent?.match(/Show (\d+)/)?.[1];
  const frames = [...r.querySelectorAll(".ds-stacktrace__frame")];
  const internal = frames.filter((f) => f.classList.contains("ds-stacktrace__frame--internal")).length;
  const cb = r.querySelector(".ds-stacktrace__filter input") as HTMLInputElement | null;
  return { expanded: t?.getAttribute("aria-expanded"), body: !!r.querySelector(".ds-stacktrace__body"), bodyId: r.querySelector(".ds-stacktrace__body")?.id ?? null, ctl,
    frames: frames.length, internal, hidden: hidden === undefined ? null : Number(hidden), showInternal: cb?.checked ?? null };
}));
export const stacktrace_expanded_matches_body = always(() => sts.current.every((x) => (x.expanded === "true") === x.body));
export const stacktrace_controls_points_to_body = always(() => sts.current.every((x) => !x.body || x.bodyId === x.ctl));
export const stacktrace_internal_filter_consistent = always(() => sts.current.every((x) => !x.body || x.showInternal === null || (x.showInternal ? x.internal === x.hidden : x.internal === 0)));
