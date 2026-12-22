import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/spinner", { widths: [1280, 390] });

const spinners = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-spinner")].map((e) => ({
    role: e.getAttribute("role"), label: e.getAttribute("aria-label") ?? "", svgHidden: e.querySelector("svg")?.getAttribute("aria-hidden"),
    cls: e.className,
  })));
export const spinner_is_labelled_status = always(() =>
  spinners.current.every((x) => x.role === "status" && x.label.trim().length > 0 && x.svgHidden === "true"));
// Only sizes/colors with a stylesheet rule may be drawn. (No scrollWidth fit check: the rotating square
// SVG's bounding box legitimately exceeds its box mid-turn while the painted arc stays inside it.)
export const spinner_uses_known_size_and_color = always(() =>
  spinners.current.every((x) => ["sm", "md", "lg"].some((s) => x.cls.includes(`ds-spinner--${s}`)) && !/ds-spinner--(?!sm\b|md\b|lg\b|primary\b|current\b)\S/.test(x.cls)));
