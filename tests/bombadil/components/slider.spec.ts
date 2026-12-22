import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/slider", { widths: [1280, 390] });

const sliders = extract((s: State) =>
  [...s.document.querySelectorAll("input.ds-slider__input")].map((i) => {
    const el = i as HTMLInputElement;
    const root = el.closest(".ds-slider")!;
    const out = root.querySelector("output");
    return {
      v: el.valueAsNumber, min: Number(el.min), max: Number(el.max),
      pct: el.style.getPropertyValue("--ds-slider-pct"),
      range: el.classList.contains("ds-slider__input--range"),
      labelled: (el.labels?.length ?? 0) > 0 || el.hasAttribute("aria-label"),
      out: out ? out.textContent : null,
    };
  }));
export const slider_value_in_bounds = always(() => sliders.current.every((x) => x.v >= x.min && x.v <= x.max));
export const slider_fill_matches_value = always(() =>
  sliders.current.every((x) => x.range || x.max <= x.min || Math.abs(parseFloat(x.pct) - ((x.v - x.min) / (x.max - x.min)) * 100) < 0.01));

const ranges = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-slider--range")].map((root) => {
    const inputs = [...root.querySelectorAll("input.ds-slider__input")] as HTMLInputElement[];
    const track = root.querySelector(".ds-slider__track");
    return {
      min: inputs[0] ? Number(inputs[0].min) : 0,
      max: inputs[0] ? Number(inputs[0].max) : 100,
      values: inputs.map((i) => i.valueAsNumber),
      thumbs: inputs.map((i) => i.dataset.thumb),
      from: track?.style.getPropertyValue("--ds-slider-from") ?? "",
      to: track?.style.getPropertyValue("--ds-slider-to") ?? "",
    };
  }));
/** A range keeps its low thumb at or below its high one, and the track span follows the two thumbs. */
export const slider_range_ordered = always(() => ranges.current.every((r) => r.values.length === 2 && r.values[0] <= r.values[1] && r.thumbs[0] === "min" && r.thumbs[1] === "max"));
export const slider_range_track_matches = always(() => ranges.current.every((r) => {
  const pct = (v: number) => r.max <= r.min ? 0 : ((v - r.min) / (r.max - r.min)) * 100;
  return r.values.length === 2 && Math.abs(parseFloat(r.from) - pct(r.values[0])) < 0.01 && Math.abs(parseFloat(r.to) - pct(r.values[1])) < 0.01;
}));
export const slider_has_label = always(() => sliders.current.every((x) => x.labelled));

const heads = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-slider__head")].map((h) => ({ scroll: h.scrollWidth, client: h.clientWidth })));
/** A long label or readout breaks inside the head instead of spilling past the slider. */
export const slider_head_fits = always(() => heads.current.every((h) => h.scroll <= h.client));
