import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/textarea");
const areas = extract((s: State) => [...s.document.querySelectorAll(".ds-textarea")].map((w) => {
  const t = w.querySelector("textarea") as HTMLTextAreaElement;
  const counter = w.querySelector("[aria-live]")?.textContent ?? null;
  const d = t.getAttribute("aria-describedby");
  return { len: t.value.length, counter, max: t.maxLength, labelled: !!t.labels?.length, descExists: d ? !!s.document.getElementById(d) : true };
}));
export const counter_matches_value = always(() => areas.current.every((a) => a.counter === null || a.counter === `${a.len}/${a.max}`));
export const length_within_max = always(() => areas.current.every((a) => a.max < 0 || a.len <= a.max));
export const textareas_labelled = always(() => areas.current.every((a) => a.labelled && a.descExists));
