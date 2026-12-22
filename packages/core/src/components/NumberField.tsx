import "./field-base.css";
import "./NumberField.css";
import { createEffect, createSignal, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronDown, chevronUp } from "@neaguio/design-system-icons/glyphs";
import { callHandler } from "./callHandler";
import { cleanClass, hasContent, nonBlank as named } from "./sanitize";
import { useControllable } from "./useControllable";

/** A known size, or "md": an unknown size has no stylesheet rule, so it would draw unstyled. As in TextField. */
const sizeOf = (v: unknown): "sm" | "md" | "lg" => (v === "sm" || v === "lg" ? v : "md");

interface NumberFieldBaseProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "type" | "min" | "max" | "step" | "aria-label" | "aria-labelledby" | "onInput" | "onBlur" | "onKeyDown" | "prefix"> {
  /** Visible label, bound to the input. Required unless the input is named via `aria-label` or `aria-labelledby`. */
  label?: string;
  /** Helper text shown below the field, linked with aria-describedby. A blank or non-string value draws nothing. */
  hint?: string;
  /** Error message; marks the field invalid and replaces the hint. A blank or non-string value draws nothing and does not replace the hint. */
  error?: string;
  /** Current value (controlled). User input only calls `onChange`; the readout keeps this value until you change it. */
  value?: number;
  /** Initial value when uncontrolled. Default `min` (0). A non-finite value reads as `min`. */
  defaultValue?: number;
  /** Lower bound. Default 0. A non-finite value reads as 0. */
  min?: number;
  /** Upper bound. Default none (unbounded). A non-finite value, or one below `min`, reads as no upper bound. */
  max?: number;
  /** Amount the stepper buttons and ArrowUp/ArrowDown move by. Default 1; a non-finite or non-positive value reads as 1. */
  step?: number;
  /** Maximum fractional digits a committed value keeps. Default: derived from `step` (0.5 keeps one, 0.25 keeps two). A negative or non-finite value reads as derived. */
  decimalScale?: number;
  /** Control height and font size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Content before the input, such as a unit or icon. Blank content draws no affix. */
  prefix?: JSX.Element;
  /** Content after the input, such as a unit. Blank content draws no affix. */
  suffix?: JSX.Element;
  /** Only boolean `true` counts. Default false. */
  disabled?: boolean;
  /** Only boolean `true` counts. The input is read-only and the stepper buttons do nothing. Default false. */
  readOnly?: boolean;
  /** Called with the new number as it is typed, and with the clamped, rounded value on blur and on a step. Only a function counts. */
  onChange?: (value: number) => void;
  /** Forwarded to the `<input>`, after the field parses the typed value. */
  onInput?: JSX.EventHandler<HTMLInputElement, InputEvent>;
  /** Forwarded to the `<input>`, after the field commits a typed draft on blur. */
  onBlur?: JSX.EventHandler<HTMLInputElement, FocusEvent>;
  /** Forwarded to the `<input>`, after the field handles the stepping keys. */
  onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/** A visible `label` is required unless the input is named via `aria-label` or `aria-labelledby`. */
export type NumberFieldProps = NumberFieldBaseProps & (
  | { label: string; "aria-label"?: string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label": string; "aria-labelledby"?: string }
  | { label?: undefined; "aria-label"?: string; "aria-labelledby": string }
);

/** A finite number, or `fallback` for anything else (strings, NaN, infinities). */
const finite = (v: unknown, fallback: number): number => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

/** Fraction digits of a step: 0.5 keeps one place, 0.25 two, a whole step none. */
const stepScale = (st: number): number => {
  if (Number.isInteger(st)) return 0;
  const text = String(st);
  const dot = text.indexOf(".");
  return dot === -1 || text.includes("e") || text.includes("E") ? 10 : Math.min(20, text.length - dot - 1);
};

/**
 * A numeric field with stepper buttons, in the spirit of MUI's NumberField: type a number, or move it by
 * `step` with the up/down buttons, ArrowUp/ArrowDown, PageUp/PageDown (ten steps) or Home/End. Typing keeps
 * partial text ("-", "1.") until blur, which commits the clamped, rounded value; `onChange` reports the
 * parsed value as typed. `TextField` is free text and `Slider` is a track: this is the stepped number
 * between them. Degenerate props read as defaults: an unknown `size` is "md", only boolean `true`
 * disables or makes it read-only, a non-positive `step` is 1, and blank labels/hints/errors/affixes
 * draw nothing.
 */
export function NumberField(props: NumberFieldProps) {
  const rest = omit(props, "label", "hint", "error", "id", "class", "size", "prefix", "suffix", "disabled", "readOnly", "value", "defaultValue", "min", "max", "step", "decimalScale", "onChange", "onInput", "onBlur", "onKeyDown", "aria-label", "aria-labelledby");
  const generated = createUniqueId();
  const id = () => (typeof props.id === "string" && props.id.trim() ? props.id.trim() : generated);
  const descId = () => `${id()}-desc`;
  const label = () => named(props.label);
  const hint = () => named(props.hint);
  const error = () => named(props.error);
  const message = () => error() ?? hint();
  const isDisabled = () => props.disabled === true;
  const isReadOnly = () => props.readOnly === true;

  const min = () => finite(props.min, 0);
  const max = () => {
    const hi = props.max;
    return typeof hi === "number" && Number.isFinite(hi) && hi >= min() ? hi : Infinity;
  };
  const step = () => {
    const st = finite(props.step, 1);
    return st > 0 ? st : 1;
  };
  const scale = () => {
    const d = props.decimalScale;
    return typeof d === "number" && Number.isFinite(d) && d >= 0 ? Math.floor(d) : stepScale(step());
  };
  const round = (v: number) => Number(v.toFixed(scale()));
  const clamp = (v: number) => Math.min(max(), Math.max(min(), v));
  const commit = (v: number) => {
    if (Number.isFinite(v)) setValue(round(clamp(v)));
  };

  const [raw, setValue] = useControllable<number>(() => props.value, finite(props.defaultValue, min()), (v) => {
    if (typeof props.onChange === "function") props.onChange(v);
  });
  const value = () => (Number.isFinite(raw()) ? round(clamp(raw())) : min());
  // Text being typed, kept verbatim ("-", "1.") until blur or a step commits a clamped, rounded value.
  // Cleared whenever a controlled parent adopts a new value, so the readout follows the parent.
  const [draft, setDraft] = createSignal<string | undefined>(undefined);
  createEffect(() => props.value, () => setDraft(undefined));
  const parse = (text: string): number | undefined => {
    const trimmed = text.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : undefined;
  };
  const display = () => (draft() ?? String(value()));
  const name = () => label() ?? named(props["aria-label"]) ?? "value";
  const atMin = () => value() <= min();
  const atMax = () => Number.isFinite(max()) && value() >= max();

  const stepBy = (steps: number) => {
    if (isDisabled() || isReadOnly()) return;
    const current = draft();
    const base = current !== undefined ? parse(current) : value();
    if (base === undefined) return;
    commit(base + steps * step());
    setDraft(undefined);
  };
  const handleInput: JSX.EventHandler<HTMLInputElement, InputEvent> = (e) => {
    setDraft(e.currentTarget.value);
    const parsed = parse(e.currentTarget.value);
    if (parsed !== undefined) setValue(parsed);
    callHandler(props.onInput, e);
  };
  const handleBlur: JSX.EventHandler<HTMLInputElement, FocusEvent> = (e) => {
    if (draft() !== undefined) {
      const parsed = parse(draft() ?? "");
      if (parsed !== undefined) commit(parsed);
      setDraft(undefined);
    }
    callHandler(props.onBlur, e);
  };
  const handleKeyDown: JSX.EventHandler<HTMLInputElement, KeyboardEvent> = (e) => {
    if (isDisabled() || isReadOnly()) return callHandler(props.onKeyDown, e);
    switch (e.key) {
      case "ArrowUp": e.preventDefault(); stepBy(1); break;
      case "ArrowDown": e.preventDefault(); stepBy(-1); break;
      case "PageUp": e.preventDefault(); stepBy(10); break;
      case "PageDown": e.preventDefault(); stepBy(-10); break;
      case "Home": e.preventDefault(); commit(min()); setDraft(undefined); break;
      case "End": if (Number.isFinite(max())) { e.preventDefault(); commit(max()); setDraft(undefined); } break;
      default: break;
    }
    callHandler(props.onKeyDown, e);
  };

  return (
    <div class={["ds-field ds-numberfield", `ds-numberfield--${sizeOf(props.size)}`, cleanClass(props.class)]}>
      <Show when={label()}><label class="ds-field__label" for={id()}>{label()}</label></Show>
      <div class={["ds-numberfield__control", error() && "ds-numberfield__control--invalid", isDisabled() && "ds-numberfield__control--disabled"]}>
        <Show when={hasContent(props.prefix)}><span class="ds-numberfield__affix">{props.prefix}</span></Show>
        <input
          {...rest}
          disabled={isDisabled()}
          readonly={isReadOnly()}
          id={id()}
          type="text"
          inputmode="decimal"
          class="ds-numberfield__input"
          value={display()}
          min={min()}
          max={Number.isFinite(max()) ? max() : undefined}
          step={step()}
          aria-label={named(props["aria-label"])}
          aria-labelledby={named(props["aria-labelledby"])}
          aria-invalid={error() ? "true" : undefined}
          aria-describedby={message() ? descId() : undefined}
          onInput={handleInput}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
        <Show when={hasContent(props.suffix)}><span class="ds-numberfield__affix">{props.suffix}</span></Show>
        <div class="ds-numberfield__stepper">
          <button
            type="button"
            class="ds-numberfield__step"
            aria-label={`Increase ${name()}`}
            disabled={isDisabled() || isReadOnly() || atMax()}
            onClick={() => stepBy(1)}
          >
            <Icon name="chevron-up" fallback={chevronUp} size="sm" />
          </button>
          <button
            type="button"
            class="ds-numberfield__step"
            aria-label={`Decrease ${name()}`}
            disabled={isDisabled() || isReadOnly() || atMin()}
            onClick={() => stepBy(-1)}
          >
            <Icon name="chevron-down" fallback={chevronDown} size="sm" />
          </button>
        </div>
      </div>
      <Show when={message()}>
        <span id={descId()} class={error() ? "ds-field__error" : "ds-field__hint"}>{message()}</span>
      </Show>
    </div>
  );
}
