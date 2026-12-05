import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/show-more", { widths: [1280, 390] });
const sm = extract((s: State) => [...s.document.querySelectorAll(".ds-showmore")].map((e) => {
  const b = e.querySelector(".ds-showmore__toggle");
  const c = e.querySelector(".ds-showmore__content");
  return { open: e.classList.contains("ds-showmore--open"), expanded: b?.getAttribute("aria-expanded"), controls: b?.getAttribute("aria-controls"), contentId: c?.id, type: b?.getAttribute("type") };
}));
export const showmore_aria_matches_state = always(() => sm.current.every((e) => e.expanded === String(e.open)));
export const showmore_controls_content = always(() => sm.current.every((e) => !!e.contentId && e.controls === e.contentId && e.type === "button"));
