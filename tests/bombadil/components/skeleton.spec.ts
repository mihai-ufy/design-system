import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/skeleton", { widths: [1280, 390] });

const sk = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-skeleton")].map((e) => ({
    hidden: e.getAttribute("aria-hidden"), text: (e.textContent ?? "").length,
    focusable: (e as HTMLElement).tabIndex >= 0,
  })));
export const skeleton_is_decorative = always(() =>
  sk.current.every((x) => x.hidden === "true" && x.text === 0 && !x.focusable));

// Only shapes with a stylesheet rule may appear; a degenerate shape reads as "text".
const shapes = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-skeleton")].map((e) => e.className));
export const only_known_shapes = always(() =>
  shapes.current.every((c) => /ds-skeleton--(text|rect|circle)\b/.test(c)));

// Every skeleton fits its host (a fixed 200px one shrinks in the 160px host) and draws at a real size:
// a % width used to make a circle 0px tall, and a bad height collapsed a rect the same way.
const fit = extract((s: State) => [...s.document.querySelectorAll<HTMLElement>(".ds-skeleton")].flatMap((e) => {
  const r = e.getBoundingClientRect(), p = e.parentElement?.getBoundingClientRect();
  const out: string[] = [];
  if (!r.width || !r.height) out.push(`a ${e.className} draws ${Math.round(r.width)}x${Math.round(r.height)}`);
  if (p && (r.left < p.left - 0.5 || r.right > p.right + 0.5)) out.push(`a ${e.className} sits ${Math.round(r.left - p.left)}..${Math.round(r.right - p.right)}px against its host`);
  return out;
}));
export const fits_its_host_and_draws = always(() => fit.current.length === 0);

// No demo sets an explicit height on a circle, so every one is square (aspect-ratio, not a % height).
const circles = extract((s: State) => [...s.document.querySelectorAll<HTMLElement>(".ds-skeleton--circle")]
  .map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height] as const; }));
export const circles_are_square = always(() => circles.current.every(([w, h]) => w > 0 && Math.abs(w - h) < 1));
