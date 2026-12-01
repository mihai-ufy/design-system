import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/show-more");
const sm = extract((s: State) => [...s.document.querySelectorAll(".ds-showmore")].map((e) => {
  const b = e.querySelector(".ds-showmore__toggle");
  const c = e.querySelector(".ds-showmore__content");
  return { open: e.classList.contains("ds-showmore--open"), expanded: b?.getAttribute("aria-expanded"), controls: b?.getAttribute("aria-controls"), contentId: c?.id, type: b?.getAttribute("type") };
}));
export const showmore_aria_matches_state = always(() => sm.current.every((e) => e.expanded === String(e.open)));
export const showmore_controls_content = always(() => sm.current.every((e) => !!e.contentId && e.controls === e.contentId && e.type === "button"));
