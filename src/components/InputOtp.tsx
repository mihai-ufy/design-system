import "./InputOtp.css";
import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

/** A usable accessible name: a string with something in it. Anything else (blank, a number, null) reads as none. */
const usableName = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;
/** A non-blank string class, or nothing: a non-string class stringified into the class list (`class={123}` drew a `123` class). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
/** A form field name: a non-blank string, trimmed. Anything else draws no hidden input. */
const cleanName = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;
/** A code value: a string as given, a finite number coerced, anything else empty: a numeric `value` used to throw on `.replace`. */
const asText = (value: unknown): string =>
  typeof value === "string" ? value : typeof value === "number" && Number.isFinite(value) ? String(value) : "";

export interface InputOtpProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Number of slots (default 6). A non-finite, non-numeric or sub-1 length reads as 6; fractions round down. */
  length?: number;
  /** The code; setting it makes the component controlled. A finite number coerces to its digits; anything else reads as empty. */
  value?: string;
  /** Initial value when uncontrolled (default ""). A finite number coerces to its digits; anything else reads as empty. */
  defaultValue?: string;
  /** Called with the new value on every edit, also when controlled. Only a function counts. */
  onChange?: (value: string) => void;
  /** Fires each time the code becomes complete (every slot filled), so again after a cleared slot is refilled. Only a function counts. */
  onComplete?: (value: string) => void;
  /** "number" (default) accepts digits only; "text" accepts ASCII letters and digits. Other characters are dropped. Any other value reads as "number". */
  type?: "number" | "text";
  /** Disables every slot. Only boolean `true` counts. */
  disabled?: boolean;
  /** Sets aria-invalid on every slot and a danger border. Only boolean `true` counts. */
  invalid?: boolean;
  /** Name of a hidden input carrying the value for form submission. A blank or non-string name draws no hidden input. */
  name?: string;
  /** Accessible name of the group (default "One-time code"). A blank or non-string name reads as the default; a direct `aria-label` names the group when `label` is blank or absent. */
  label?: string;
}

export function InputOtp(props: InputOtpProps) {
  const rest = omit(props, "length", "value", "defaultValue", "onChange", "onComplete", "type", "disabled", "invalid", "name", "label", "class", "children", "aria-label");
  // A degenerate length used to draw no slots at all (0, -3, NaN) or throw (Infinity), and a fraction left every
  // slot at tabIndex -1 (active() was fractional, so no slot matched it): read those as the default, floor the rest.
  const len = () => (typeof props.length === "number" && Number.isFinite(props.length) && props.length >= 1 ? Math.floor(props.length) : 6);
  const type = () => (props.type === "text" ? "text" : "number");
  const name = () => usableName(props.label) ?? usableName(props["aria-label"]) ?? "One-time code";
  const fieldName = () => cleanName(props.name);
  const [value, setValue] = useControllable(() => (props.value === undefined ? undefined : asText(props.value)), asText(props.defaultValue), (v) => { if (typeof props.onChange === "function") props.onChange(v); });
  let root!: HTMLDivElement;
  const slotEls = () => Array.from(root.querySelectorAll<HTMLInputElement>(".ds-input-otp__slot"));
  /** Index of the first empty slot (or the last slot when full): where the next character goes. */
  const active = () => Math.min(cleanValue().length, len() - 1);
  /** Set while the component moves focus itself, so onFocus does not redirect it. */
  let moving = false;
  const focusAt = (i: number) => {
    const el = slotEls()[Math.max(0, Math.min(len() - 1, i))];
    moving = true;
    try { el?.focus(); } finally { moving = false; }
    el?.select();
  };
  const clean = (s: string) => (typeof s !== "string" ? "" : type() === "text" ? s.replace(/[^a-zA-Z0-9]/g, "") : s.replace(/\D/g, ""));
  /** The value as the slots show it: characters the type drops removed, cut to `length` (a raw initial or controlled value bypasses `clean`). */
  const cleanValue = () => clean(value()).slice(0, len());
  const chars = () => Array.from({ length: len() }, (_, i) => cleanValue()[i] ?? "");

  const commit = (arr: string[]) => {
    const v = arr.join("").slice(0, len());
    const before = cleanValue();
    if (v === before) return; // Nothing changed: do not report the same value again.
    setValue(v);
    if (v.length === len() && before.length !== len() && !arr.includes("") && typeof props.onComplete === "function") props.onComplete(v);
  };
  /** Write the accepted characters of `text` from slot i on, then focus the slot after the last one written. */
  const fill = (i: number, text: string) => {
    const start = Math.min(i, cleanValue().length);
    const t = clean(text).slice(0, len() - start);
    if (!t) return;
    const arr = chars();
    for (let k = 0; k < t.length; k++) arr[start + k] = t[k];
    commit(arr);
    focusAt(start + t.length);
  };
  const clearAt = (i: number) => {
    const arr = chars();
    if (arr[i]) { arr[i] = ""; commit(arr); }
    else if (i > 0) { arr[i - 1] = ""; commit(arr); focusAt(i - 1); }
  };

  return (
    <div {...rest} ref={root} role="group" aria-label={name()}
      class={["ds-input-otp", props.invalid === true && "ds-input-otp--invalid", cleanClass(props.class)]}>
      <For each={Array.from({ length: len() }, (_, i) => i)}>{(i) => (
        <input
          class="ds-input-otp__slot"
          type="text"
          inputmode={type() === "text" ? "text" : "numeric"}
          autocomplete={i === 0 ? "one-time-code" : "off"}
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          tabindex={i === active() ? 0 : -1}
          disabled={props.disabled === true}
          aria-invalid={props.invalid === true ? "true" : undefined}
          aria-label={`${type() === "text" ? "Character" : "Digit"} ${i + 1} of ${len()}`}
          value={chars()[i]}
          onFocus={(e) => {
            // Taps and clicks on a slot past the first empty one would leave gaps: send focus to where input goes next.
            if (!moving && i > active()) { focusAt(active()); return; }
            e.currentTarget.select();
          }}
          onInput={(e) => {
            const el = e.currentTarget;
            const old = chars()[i];
            let raw = el.value;
            // No maxlength, so a phone's SMS autofill can drop the whole code into one slot. When a single
            // character lands next to the existing one (the tap cleared the selection), keep only the new one.
            if (old && raw.length === old.length + 1) raw = raw.charAt((el.selectionStart ?? raw.length) - 1);
            el.value = old;
            if (raw === "") { clearAt(i); return; } // Android keyboards report Backspace as "Unidentified"; it arrives here.
            fill(i, raw);
          }}
          onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData?.getData("text") ?? ""); }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              clearAt(i);
            } else if (e.key === "Delete") {
              e.preventDefault();
              if (chars()[i]) { const arr = chars(); arr[i] = ""; commit(arr); }
            } else if (e.key === "Home") {
              e.preventDefault();
              focusAt(0);
            } else if (e.key === "End") {
              e.preventDefault();
              focusAt(active());
            } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              // Slots are always laid out left to right (InputOtp.css), so arrows map directly.
              focusAt(Math.min(active(), i + (e.key === "ArrowRight" ? 1 : -1)));
            }
          }}
        />
      )}</For>
      <Show when={fieldName()}><input type="hidden" name={fieldName()} value={cleanValue()} /></Show>
    </div>
  );
}
