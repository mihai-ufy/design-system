import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/spinner", { widths: [1280, 390] });

const spinners = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-spinner")].map((e) => ({
    role: e.getAttribute("role"), label: e.getAttribute("aria-label") ?? "", svgHidden: e.querySelector("svg")?.getAttribute("aria-hidden"),
    now: e.getAttribute("aria-valuenow"), max: e.getAttribute("aria-valuemax"), determinate: e.classList.contains("ds-spinner--determinate"),
    shown: e.querySelector(".ds-spinner__value")?.textContent ?? null, cls: e.className,
  })));
export const spinner_is_labelled_status_or_progressbar = always(() =>
  spinners.current.every((x) => x.label.trim().length > 0 && x.svgHidden === "true" &&
    (x.determinate ? x.role === "progressbar" && x.max === "100" && x.now !== null && Number(x.now) >= 0 && Number(x.now) <= 100
      : x.role === "status" && x.now === null)));
export const spinner_shown_value_is_percent = always(() =>
  spinners.current.every((x) => x.shown === null || (x.determinate && /^\d+%$/.test(x.shown) && Number(x.shown.slice(0, -1)) >= 0 && Number(x.shown.slice(0, -1)) <= 100)));
// Only sizes/colors with a stylesheet rule may be drawn. (No scrollWidth fit check: the rotating square
// SVG's bounding box legitimately exceeds its box mid-turn while the painted arc stays inside it.)
export const spinner_uses_known_size_and_color = always(() =>
  spinners.current.every((x) => ["sm", "md", "lg"].some((s) => x.cls.includes(`ds-spinner--${s}`)) && !/ds-spinner--(?!sm\b|md\b|lg\b|primary\b|current\b|determinate\b)\S/.test(x.cls)));
