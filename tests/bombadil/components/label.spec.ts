import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/label");
const labels = extract((s: State) => [...s.document.querySelectorAll("label.ds-label")].map((l) => {
  const f = l.getAttribute("for");
  return { for: f, resolves: f ? !!s.document.getElementById(f) : true, star: [...l.querySelectorAll(".ds-label__required")].every((r) => r.getAttribute("aria-hidden") === "true"), cls: l.className };
}));
export const label_for_resolves = always(() => labels.current.every((l) => l.resolves));
export const required_marker_hidden_from_at = always(() => labels.current.every((l) => l.star));
export const label_class_clean = always(() => labels.current.every((l) => !/undefined|null/.test(l.cls) && l.cls === l.cls.trim()));
