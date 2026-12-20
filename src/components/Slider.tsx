import "./field-base.css";
import "./Slider.css";
import { createUniqueId, omit, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

/**
 * `class` goes on the wrapper div; `id` (default generated, the label and the readout point at it), a `style` object
 * (merged with the `--ds-slider-pct` fill variable) and other input attributes (name, disabled, aria-*) go on the input.
 */
export interface SliderProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "size" | "type" | "min" | "max" | "step"> {
  /** Visible label, bound to the input (its accessible name). */
  label: string;
  /** Current value (controlled): user input only calls onChange; the readout and fill keep this value until you change it. */
  value?: number;
  /** Initial value when uncontrolled. Default min. */
  defaultValue?: number;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** Show the current value next to the label, in an <output> tied to the input. Default false. */
  showValue?: boolean;
  /** Formats the shown value and sets aria-valuetext (absent without it). Default String(value). */
  format?: (value: number) => string;
  /** Called with the new number on every input event (while dragging, on each key press), not on change. */
  onChange?: (value: number) => void;
}

/** Single-thumb slider on a native range input: arrow, Home/End and PageUp/PageDown keys work out of the box. */
export function Slider(props: SliderProps) {
  const rest = omit(props, "label", "id", "class", "value", "defaultValue", "min", "max", "step", "showValue", "format", "onChange", "onInput", "style");
  const generated = createUniqueId();
  const id = () => props.id ?? generated;
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const [raw, setValue] = useControllable(() => props.value, props.defaultValue ?? untrack(min), (v) => props.onChange?.(v));
  // The browser snaps a range input to the step grid (and clamps it to min/max) before reporting it, but a prop or
  // defaultValue need not be on the grid: 123456 with step 1000 renders 123000 while the fill and readout kept 123456.
  // Snap the value the input, fill and readout all read, so they never disagree.
  const value = () => {
    const v = raw(), lo = min(), hi = max(), st = props.step ?? 1;
    if (!Number.isFinite(v)) return lo;
    const clamped = Math.min(hi, Math.max(lo, v));
    if (!Number.isFinite(st) || st <= 0) return clamped;
    return Number((Math.min(hi, lo + Math.round((clamped - lo) / st) * st)).toFixed(10));
  };
  const text = () => props.format?.(value()) ?? String(value());
  const pct = () => (max() > min() ? `${((value() - min()) / (max() - min())) * 100}%` : "0%");
  return (
    <div class={["ds-slider", props.class]}>
      <div class="ds-slider__head">
        <label class="ds-field__label" for={id()}>{props.label}</label>
        <Show when={props.showValue}><output for={id()} class="ds-slider__value">{text()}</output></Show>
      </div>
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
        aria-valuetext={props.format ? text() : undefined}
        onInput={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
