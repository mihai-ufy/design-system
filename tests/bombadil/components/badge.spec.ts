import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/badge", { widths: [1280, 390] });
const bs = extract((s: State) => [...s.document.querySelectorAll(".ds-badge")].map((b) => {
  const r = b.getBoundingClientRect();
  return { cls: b.className, w: r.width, right: r.right, vw: s.window.innerWidth, scrollW: b.scrollWidth, clientW: b.clientWidth };
}));
export const badge_classes_clean = always(() => bs.current.every((b) => !b.cls.includes("undefined") && !/\s$/.test(b.cls) && /ds-badge--(neutral|info|success|warning|danger|solid|outline)/.test(b.cls) && /ds-badge--(sm|md|lg)/.test(b.cls)));
// A badge never pushes past the viewport or scrolls inside itself: a long unbreakable label
// breaks inside the pill instead of widening it past its container.
export const badge_fits = always(() => bs.current.every((b) => b.right <= b.vw + 1 && b.scrollW <= b.clientW + 1));
