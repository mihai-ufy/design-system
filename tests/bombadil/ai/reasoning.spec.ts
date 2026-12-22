import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/reasoning", { widths: [1280, 390] });
const rs = extract((s: State) => [...s.document.querySelectorAll(".ds-reasoning")].map((r) => {
  const t = r.querySelector(".ds-reasoning__trigger");
  return { expanded: t?.getAttribute("aria-expanded"), state: r.querySelector(".ds-reasoning__content")?.getAttribute("data-expanded") ?? null,
    label: r.querySelector(".ds-reasoning__label")?.textContent ?? "", shimmer: !!r.querySelector(".ds-reasoning__label--shimmer") };
}));
export const reasoning_expanded_is_boolean = always(() => rs.current.every((r) => r.expanded === "true" || r.expanded === "false"));
export const reasoning_has_label = always(() => rs.current.every((r) => r.label.length > 0));
export const reasoning_shimmer_only_while_thinking = always(() => rs.current.every((r) => r.shimmer === (r.label === "Thinking...")));
// Only a finite, positive duration ever reaches a label, and 1 takes the singular.
export const reasoning_label_is_well_formed = always(() => rs.current.every((r) => {
  // Only a duration label is checked: "Thinking...", "Reasoning" and custom labels are legitimate.
  if (!r.label.startsWith("Thought for")) return true;
  const m = /^Thought for (\d+(?:\.\d+)?) (second|seconds)$/.exec(r.label);
  return !!m && Number(m[1]) > 0 && (Number(m[1]) === 1) === (m[2] === "second");
}));
// Blank children draw no body, so a drawn body always has something in it.
const bodies = extract((s: State) => [...s.document.querySelectorAll(".ds-reasoning__body")].map((b) => (b.textContent ?? "").trim()));
export const reasoning_body_is_never_blank = always(() => bodies.current.every((text) => text.length > 0));
const geometry = extract((s: State) => ({
  roots: [...s.document.querySelectorAll(".ds-reasoning")].map((r) => ({ sw: (r as HTMLElement).scrollWidth, cw: (r as HTMLElement).clientWidth })),
  triggers: [...s.document.querySelectorAll(".ds-reasoning__trigger")].map((t) => ({ sw: (t as HTMLElement).scrollWidth, cw: (t as HTMLElement).clientWidth, h: (t as HTMLElement).offsetHeight })),
  bodies: [...s.document.querySelectorAll(".ds-reasoning__body")].map((b) => ({ sw: (b as HTMLElement).scrollWidth, cw: (b as HTMLElement).clientWidth })),
}));
/** No root, trigger or body scrolls past its own box, in a 200px host as well as at full width. The chevron
    rotating 180deg overflows its own box by ~3px mid-animation, so the fit must hold once it settles. */
export const reasoning_fits_its_host = always(eventually(() => [...geometry.current.roots, ...geometry.current.triggers, ...geometry.current.bodies]
  .every((g) => g.sw <= g.cw + 1)).within(1, "seconds"));
/** Triggers keep a 24px hit area. */
export const reasoning_hits_are_24px = always(() => geometry.current.triggers.every((t) => t.h >= 24));
