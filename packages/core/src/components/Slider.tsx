import "./field-base.css";
import "./Slider.css";
import { createUniqueId, omit, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

/**
 * `class` goes on the wrapper div; `id` (default generated, the label and the readout point at it), a `style` object
 * (merged with the `--ds-slider-pct` fill variable, or `--ds-slider-from`/`--ds-slider-to` on the range track) and other
 * input attributes (name, disabled, aria-*) go on the input. A range value draws two inputs: the first takes `id`,
 * the second `${id}-max`.
 */
export interface SliderProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "type" | "min" | "max" | "step"> {
  /** Visible label, bound to the input (its accessible name). */
  label: string;
  /**
   * Current value (controlled): user input only calls onChange; the readout and fill keep this value until you change it.
   * A `[low, high]` tuple draws a two-thumb range slider instead of one thumb.
   */
  value?: number | readonly [number, number];
  /** Initial value when uncontrolled. Default min. A `[low, high]` tuple starts a two-thumb range slider. */
  defaultValue?: number | readonly [number, number];
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** Show the current value next to the label, in an <output> tied to the input. For a range, "low – high". Default false; only boolean `true` counts. */
  showValue?: boolean;
  /** Formats the shown value and sets aria-valuetext (absent without it). Default String(value). */
  format?: (value: number) => string;
  /**
   * Called with the new number on every input event (while dragging, on each key press), not on change.
   * For a range, called with the new `[low, high]` tuple instead; the thumbs never cross.
   */
  onChange?: (value: number | readonly [number, number]) => void;
}

/** Single-thumb slider on a native range input: arrow, Home/End and PageUp/PageDown keys work out of the box. A `[low, high]` value or defaultValue draws two thumbs on one track, each a native range input, that cannot pass each other. */
export function Slider(props: SliderProps) {
  const rest = omit(props, "label", "id", "class", "value", "defaultValue", "min", "max", "step", "showValue", "format", "onChange", "onInput", "style");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const [raw, setValue] = useControllable<number | readonly [number, number]>(() => props.value, props.defaultValue ?? untrack(min), (v) => {
    if (typeof props.onChange === "function") (props.onChange as (value: number | readonly [number, number]) => void)(v);
  });
  // The browser snaps a range input to the step grid (and clamps it to min/max) before reporting it, but a prop or
  // defaultValue need not be on the grid: 123456 with step 1000 renders 123000 while the fill and readout kept 123456.
  // Snap the value the input, fill and readout all read, so they never disagree.
  const snap = (v: unknown): number => {
    if (typeof v !== "number" || !Number.isFinite(v)) return min();
    const lo = min(), hi = max(), st = props.step ?? 1;
    const clamped = Math.min(hi, Math.max(lo, v));
    if (!Number.isFinite(st) || st <= 0) return clamped;
    return Number((Math.min(hi, lo + Math.round((clamped - lo) / st) * st)).toFixed(10));
  };
  const isRange = () => Array.isArray(raw());
  const value = () => snap(raw());
  // A range tuple that is not exactly two finite numbers (wrong length, non-number, NaN, infinity) reads as the full
  // range, and an inverted pair reads sorted, so the two thumbs always draw in order inside min…max.
  const rangeValue = (): readonly [number, number] => {
    const r = raw();
    if (!Array.isArray(r) || r.length !== 2 || typeof r[0] !== "number" || typeof r[1] !== "number" || !Number.isFinite(r[0]) || !Number.isFinite(r[1]))
      return [min(), Math.max(min(), max())];
    const lo = snap(r[0]), hi = snap(r[1]);
    return [Math.min(lo, hi), Math.max(lo, hi)];
  };
  const pctOf = (v: number) => (max() > min() ? `${((v - min()) / (max() - min())) * 100}%` : "0%");
  const pct = () => pctOf(value());
  const fmt = (v: number) => (typeof props.format === "function" ? props.format(v) : String(v));
  const text = () => fmt(value());
  const rangeText = () => `${fmt(rangeValue()[0])} – ${fmt(rangeValue()[1])}`;
  // Move one thumb, clamped to the other thumb so the pair can never invert (equal thumbs are allowed).
  const setThumb = (index: 0 | 1, next: number) => {
    const [lo, hi] = rangeValue();
    setValue(index === 0 ? [Math.min(snap(next), hi), hi] : [lo, Math.max(snap(next), lo)]);
  };
  const thumbProps = (index: 0 | 1) => ({
    ...rest,
    id: index === 0 ? id() : `${id()}-max`,
    type: "range" as const,
    class: "ds-slider__input ds-slider__input--range",
    style: typeof props.style === "object" ? props.style : {},
    min: min(),
    max: max(),
    step: props.step ?? 1,
    value: rangeValue()[index],
    "aria-label": `${props.label} ${index === 0 ? "minimum" : "maximum"}`,
    "aria-valuetext": typeof props.format === "function" ? fmt(rangeValue()[index]) : undefined,
    "data-thumb": index === 0 ? "min" : "max",
    onInput: (e: InputEvent & { currentTarget: HTMLInputElement }) => setThumb(index, e.currentTarget.valueAsNumber),
  });
  return (
    <div class={["ds-slider", isRange() && "ds-slider--range", props.class]}>
      <div class="ds-slider__head">
        <label class="ds-field__label" for={id()}>{props.label}</label>
        <Show when={props.showValue === true}>
          <output for={id()} class="ds-slider__value">{isRange() ? rangeText() : text()}</output>
        </Show>
      </div>
      <Show
        when={!isRange()}
        fallback={
          <div class="ds-slider__track" style={{ "--ds-slider-from": pctOf(rangeValue()[0]), "--ds-slider-to": pctOf(rangeValue()[1]) }}>
            <input {...thumbProps(0)} />
            <input {...thumbProps(1)} />
          </div>
        }
      >
        <input
          {...rest}
          id={id()}
          type="range"
          class="ds-slider__input"
          style={{ ...(typeof props.style === "object" ? props.style : {}), "--ds-slider-pct": pct() }}
          min={min()}
          max={max()}
          step={props.step ?? 1}
          value={value()}
          aria-valuetext={typeof props.format === "function" ? text() : undefined}
          onInput={(e) => setValue(e.currentTarget.valueAsNumber)}
        />
      </Show>
    </div>
  );
}
