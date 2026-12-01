import "./InputOtp.css";
import { For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";

export interface InputOtpProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Number of slots. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fires once when every slot is filled. */
  onComplete?: (value: string) => void;
  /** "number" accepts digits only; "text" accepts letters and digits. */
  type?: "number" | "text";
  disabled?: boolean;
  invalid?: boolean;
  /** Name of a hidden input carrying the value for form submission. */
  name?: string;
  /** Accessible name of the group. */
  label?: string;
}

export function InputOtp(props: InputOtpProps) {
  const rest = omit(props, "length", "value", "defaultValue", "onChange", "onComplete", "type", "disabled", "invalid", "name", "label", "class", "children");
  const len = () => props.length ?? 6;
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? "", props.onChange);
  let root!: HTMLDivElement;
  const slotEls = () => Array.from(root.querySelectorAll<HTMLInputElement>(".ds-input-otp__slot"));
  const focusAt = (i: number) => { const el = slotEls()[Math.max(0, Math.min(len() - 1, i))]; el?.focus(); el?.select(); };
  const clean = (s: string) => (props.type === "text" ? s.replace(/[^a-zA-Z0-9]/g, "") : s.replace(/\D/g, ""));
  const chars = () => Array.from({ length: len() }, (_, i) => value()[i] ?? "");

  const commit = (arr: string[]) => {
    const v = arr.join("").slice(0, len());
    const before = value();
    setValue(v);
    if (v.length === len() && before.length !== len() && !arr.includes("")) props.onComplete?.(v);
  };
  /** Write `text` starting at slot i; returns index to focus next. */
  const fill = (i: number, text: string) => {
    const t = clean(text).slice(0, len() - i);
    if (!t) return;
    const arr = chars();
    for (let k = 0; k < t.length; k++) arr[i + k] = t[k];
    commit(arr);
    focusAt(i + t.length);
  };

  return (
    <div {...rest} ref={root} role="group" aria-label={props.label ?? "One-time code"}
      class={`ds-input-otp ${props.invalid ? "ds-input-otp--invalid" : ""} ${props.class ?? ""}`}>
      <For each={Array.from({ length: len() }, (_, i) => i)}>{(i) => (
        <input
          class="ds-input-otp__slot"
          type="text"
          inputmode={props.type === "text" ? "text" : "numeric"}
          autocomplete={i === 0 ? "one-time-code" : "off"}
          maxlength={1}
          disabled={props.disabled}
          aria-invalid={props.invalid ? "true" : undefined}
          aria-label={`Digit ${i + 1} of ${len()}`}
          value={chars()[i]}
          onFocus={(e) => e.currentTarget.select()}
          onInput={(e) => {
            const el = e.currentTarget;
            const t = clean(el.value);
            if (!t) { el.value = chars()[i]; return; }
            fill(i, t);
          }}
          onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData?.getData("text") ?? ""); }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              const arr = chars();
              if (arr[i]) { arr[i] = ""; commit(arr); }
              else if (i > 0) { arr[i - 1] = ""; commit(arr); focusAt(i - 1); }
            } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
              focusAt(i + ((e.key === "ArrowRight") !== rtl ? 1 : -1));
            }
          }}
        />
      )}</For>
      {props.name ? <input type="hidden" name={props.name} value={value()} /> : null}
    </div>
  );
}
