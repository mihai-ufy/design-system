import "./Rating.css";
import { For, createMemo, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { star, starFilled } from "@neaguio/design-system-icons/glyphs";
import { callHandler } from "./callHandler";
import { isRtl } from "./roving";
import { cleanClass, cleanString } from "./sanitize";
import { useControllable } from "./useControllable";

export interface RatingProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "onKeyDown"> {
  /** Current rating (controlled). Non-numbers and NaN read as 0; infinities clamp to the ends; out-of-range and off-grid values snap to the nearest step. */
  value?: number;
  /** Initial rating when uncontrolled. Default 0 (unrated); cleaned the same way as `value`. */
  defaultValue?: number;
  /** Number of stars. Default 5; a non-finite, non-number or sub-1 value reads as 5, and the count caps at 10. */
  max?: number;
  /** Smallest step. Default 1; only 0.5 counts, any other value reads as 1. */
  precision?: 0.5 | 1;
  /** Star size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Only boolean `true` counts; shows the rating without making any star interactive. Default false. */
  readOnly?: boolean;
  /** Only boolean `true` counts; disables every star. Default false. */
  disabled?: boolean;
  /** Accessible name of the radiogroup. Wins over `aria-label`; a blank name reads as "Rating". Default "Rating". */
  label?: string;
  /** Called with the new rating when a star is pressed or an arrow key moves it, also when controlled. Only a function counts. */
  onChange?: (value: number) => void;
  /** Forwarded to the root; when it prevents the default, the rating's own arrow-key handling is skipped. */
  onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const STAR_PX = { sm: 16, md: 20, lg: 24 } as const;

/**
 * A star rating input: one `role="radio"` button per step in a `radiogroup`, so arrows move the rating
 * (Up/Right up, Down/Left down, mirrored in RTL) and Home/End jump to the ends; the checked star is the
 * single tab stop. With `precision={0.5}` each star splits into left and right half buttons. A click on
 * the checked star keeps the rating — there is no way to clear it to 0 by pressing a star.
 */
export function Rating(props: RatingProps) {
  const rest = omit(props, "value", "defaultValue", "max", "precision", "size", "readOnly", "disabled",
    "label", "onChange", "onKeyDown", "class", "aria-label");
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const precision = () => (props.precision === 0.5 ? 0.5 : 1);
  const max = () => (typeof props.max === "number" && Number.isFinite(props.max) && props.max >= 1
    ? Math.min(10, Math.floor(props.max)) : 5);
  // Snap a raw value onto the step grid inside 0…max, so the checked star, the filled stars and
  // onChange never disagree about a value that arrived off-grid (2.7 with precision 1 reads as 3).
  const clean = (raw: unknown): number => {
    if (typeof raw !== "number" || Number.isNaN(raw)) return 0;
    const clamped = Math.min(max(), Math.max(0, raw));
    return Number((Math.round(clamped / precision()) * precision()).toFixed(1));
  };
  const [rawValue, setValue] = useControllable(
    () => props.value,
    clean(props.defaultValue),
    (v) => { if (typeof props.onChange === "function") props.onChange(v); },
  );
  const value = () => clean(rawValue());
  const steps = createMemo(() => {
    const count = max() * (precision() === 0.5 ? 2 : 1);
    return Array.from({ length: count }, (_, i) => Number(((i + 1) * precision()).toFixed(1)));
  });
  const inactive = () => props.readOnly === true || props.disabled === true;
  const name = () => cleanString(props.label) ?? cleanString(props["aria-label"]) ?? "Rating";
  const pick = (next: number) => {
    if (inactive() || next === value()) return;
    setValue(next);
  };
  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented || inactive()) return;
    const rtl = isRtl(e.currentTarget);
    const up = e.key === "ArrowUp" || (rtl ? e.key === "ArrowLeft" : e.key === "ArrowRight");
    const down = e.key === "ArrowDown" || (rtl ? e.key === "ArrowRight" : e.key === "ArrowLeft");
    let next: number;
    if (up) next = Math.min(max(), value() + precision());
    else if (down) next = Math.max(0, value() - precision());
    else if (e.key === "Home") next = precision();
    else if (e.key === "End") next = max();
    else return;
    if (next === value()) return;
    e.preventDefault();
    setValue(next);
    // Focus follows the selection, as in a native radio group; only when the key actually moved it.
    e.currentTarget.querySelector<HTMLButtonElement>(`button[data-value="${next}"]`)?.focus();
  };
  return (
    <div
      {...rest}
      role="radiogroup"
      aria-label={name()}
      class={["ds-rating", `ds-rating--${size()}`, inactive() && "ds-rating--inactive", props.disabled === true && "ds-rating--disabled", cleanClass(props.class)]}
      onKeyDown={onKeyDown}
    >
      <For each={steps()}>
        {(step, i) => {
          // With half steps, the odd steps fill the left half of a star and the even steps its right half.
          const half = () => (precision() === 0.5 ? (i() % 2 === 0 ? "left" : "right") : undefined);
          // Functions, not values: called inside the JSX so they re-evaluate when the rating changes.
          const filled = () => step <= value();
          return (
            <button
              type="button"
              role="radio"
              data-value={step}
              aria-checked={step === value() ? "true" : "false"}
              aria-label={`${step} star${step === 1 ? "" : "s"}`}
              tabindex={step === value() || (value() === 0 && i() === 0) ? 0 : -1}
              disabled={inactive()}
              class={["ds-rating__star", half() && `ds-rating__star--${half()}`, filled() && "ds-rating__star--filled"]}
              onClick={() => pick(step)}
            >
              <span class="ds-rating__glyph" aria-hidden="true">
                <Icon name={filled() ? "star-filled" : "star"} fallback={filled() ? starFilled : star} size={STAR_PX[size()]} />
              </span>
            </button>
          );
        }}
      </For>
    </div>
  );
}
