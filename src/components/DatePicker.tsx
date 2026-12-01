import "./DatePicker.css";
import { Popover as KPopover } from "@kobalte/core/popover";
import { createSignal, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Calendar } from "./Calendar";
import { RtlLocale, useOverlayDir } from "./overlayDir";

export interface DatePickerProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value" | "children"> {
  /** Selected date (controlled). Use null for "no date". */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  /** Text shown when no date is selected. */
  placeholder?: string;
  disabled?: boolean;
  min?: Date;
  max?: Date;
  locale?: string;
  weekStart?: 0 | 1;
  /** Intl.DateTimeFormat options used to format the trigger text. */
  formatOptions?: Intl.DateTimeFormatOptions;
  /** Show a button that clears the selected date. */
  clearable?: boolean;
}

export function DatePicker(props: DatePickerProps) {
  const rest = omit(props, "value", "defaultValue", "onChange", "placeholder", "disabled", "min", "max", "locale", "weekStart", "formatOptions", "clearable", "class");
  const [inner, setInner] = createSignal<Date | null>(props.defaultValue ?? null);
  const [open, setOpen] = createSignal(false);
  // null is a valid controlled value ("no date"), so test for undefined rather than using ??.
  const value = () => (props.value !== undefined ? props.value : inner());
  const setValue = (d: Date | null) => { setInner(d); props.onChange?.(d); };
  const text = () => value()!.toLocaleDateString(props.locale, props.formatOptions ?? { dateStyle: "long" });
  const select = (d: Date) => { setValue(d); setOpen(false); };
  const dir = useOverlayDir();
  return (
    <span class={["ds-datepicker", props.class]}>
      <RtlLocale><KPopover open={open()} onOpenChange={setOpen} placement="bottom-start" gutter={6}>
        <KPopover.Trigger
          {...rest}
          disabled={props.disabled}
          class="ds-datepicker__trigger"
          data-placeholder={value() ? undefined : ""}
        >
          <span class="ds-datepicker__icon" aria-hidden="true">📅</span>
          <span class="ds-datepicker__text">{value() ? text() : (props.placeholder ?? "Pick a date")}</span>
        </KPopover.Trigger>
        <KPopover.Portal>
          <KPopover.Content class="ds-datepicker__content" aria-label="Choose date" dir={dir()}>
            <Calendar value={value()} min={props.min} max={props.max} locale={props.locale} weekStart={props.weekStart} onChange={select} />
          </KPopover.Content>
        </KPopover.Portal>
      </KPopover></RtlLocale>
      <Show when={props.clearable && value() && !props.disabled}>
        <button type="button" class="ds-datepicker__clear" aria-label="Clear date" onClick={() => setValue(null)}>×</button>
      </Show>
    </span>
  );
}
