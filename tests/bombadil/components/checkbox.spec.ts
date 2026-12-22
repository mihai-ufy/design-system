import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/checkbox", { widths: [1280, 390] });
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-checkbox input")].map((i) => ({ checked: (i as HTMLInputElement).checked, aria: i.getAttribute("aria-checked"), ind: (i as HTMLInputElement).indeterminate })));
export const checkbox_aria_matches_state = always(() => boxes.current.every((b) => b.aria === null || b.aria === String(b.checked) || (b.aria === "mixed" && b.ind)));
const names = extract((s: State) => [...s.document.querySelectorAll(".ds-checkbox")].map((c) => (c.querySelector(".ds-checkbox__label")?.textContent ?? "").trim().length > 0));
export const checkbox_has_label = always(() => names.current.every(Boolean));
// A checkbox is a square box, not a circle: square rect and a token corner radius, never the pill radius.
const controlShapes = extract((s: State) => [...s.document.querySelectorAll(".ds-checkbox__control")].map((c) => {
  const r = c.getBoundingClientRect();
  return { square: r.width === r.height, radius: s.window.getComputedStyle(c).borderTopLeftRadius };
}));
export const checkbox_control_is_a_square_box = always(() => controlShapes.current.every((c) => c.square && c.radius !== "9999px"));

// Only size classes with a stylesheet, the drawn box at its declared outer size (border inside), and the root
// inside its parent: unknown sizes read as md, and a long label breaks in a narrow host.
const known = extract((s: State) => [...s.document.querySelectorAll(".ds-checkbox")].map((c) => {
  const ctrl = c.querySelector(".ds-checkbox__control")!.getBoundingClientRect();
  const r = c.getBoundingClientRect(), p = c.parentElement?.getBoundingClientRect();
  const want = c.classList.contains("ds-checkbox--sm") ? 16 : 20;
  return ["sm", "md"].filter((z) => c.classList.contains(`ds-checkbox--${z}`)).length === 1
    && ctrl.width === want && ctrl.height === want
    && (!p || (r.left >= p.left - 1 && r.right <= p.right + 1));
}));
export const checkbox_known_size_declared_box_and_fits = always(() => known.current.every(Boolean));
