import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/slider");

const sliders = extract((s: State) =>
  [...s.document.querySelectorAll("input.ds-slider__input")].map((i) => {
    const el = i as HTMLInputElement;
    const root = el.closest(".ds-slider")!;
    const out = root.querySelector("output");
    return {
      v: el.valueAsNumber, min: Number(el.min), max: Number(el.max),
      pct: el.style.getPropertyValue("--ds-slider-pct"),
      labelled: (el.labels?.length ?? 0) > 0,
      out: out ? out.textContent : null,
    };
  }));
export const slider_value_in_bounds = always(() => sliders.current.every((x) => x.v >= x.min && x.v <= x.max));
export const slider_fill_matches_value = always(() =>
  sliders.current.every((x) => x.max <= x.min || Math.abs(parseFloat(x.pct) - ((x.v - x.min) / (x.max - x.min)) * 100) < 0.01));
export const slider_has_label = always(() => sliders.current.every((x) => x.labelled));
