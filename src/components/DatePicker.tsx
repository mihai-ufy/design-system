import "./DatePicker.css";
import { Popover as KPopover } from "@kobalte/core/popover";
import { createSignal, createUniqueId, omit, onCleanup, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Calendar } from "./Calendar";
import { RtlLocale, useOverlayDir } from "./overlayDir";

export interface DatePickerProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value" | "children" | "name"> {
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
  /**
   * Use the platform's own date picker (`<input type="date">`).
   * `"auto"` (default) does so on touch devices (`pointer: coarse`), where the OS picker is easier to use and
   * better supported by screen readers; `true` always; `false` never.
   */
  native?: boolean | "auto";
  /** Form field name; the date is submitted as `YYYY-MM-DD` (empty when no date). */
  name?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** Local calendar date as `YYYY-MM-DD` (the `<input type="date">` value format). */
export const toISODate = (d: Date | null | undefined) => (d ? `${String(d.getFullYear()).padStart(4, "0")}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "");
/** Parses `YYYY-MM-DD` as a local date; null for empty or malformed input. */
export const fromISODate = (s: string) => {
  const m = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  d.setFullYear(+m[1]); // years 0-99 would otherwise map to 1900-1999
  return d.getMonth() === +m[2] - 1 ? d : null;
};

/** True while the primary pointer is coarse (touch). Follows changes, e.g. a tablet docking a trackpad. */
function useCoarsePointer() {
  const mq = typeof matchMedia === "function" ? matchMedia("(pointer: coarse)") : undefined;
  const [coarse, setCoarse] = createSignal(!!mq?.matches);
  if (mq) {
    const sync = () => setCoarse(mq.matches);
    mq.addEventListener?.("change", sync);
    onCleanup(() => mq.removeEventListener?.("change", sync));
  }
  return coarse;
}

const CalendarIcon = () => (
  <svg class="ds-datepicker__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" /><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
  </svg>
);

export function DatePicker(props: DatePickerProps) {
  const rest = omit(props, "value", "defaultValue", "onChange", "placeholder", "disabled", "min", "max", "locale", "weekStart", "formatOptions", "clearable", "native", "name", "class", "id", "aria-labelledby");
  const [inner, setInner] = createSignal<Date | null>(props.defaultValue ?? null);
  const [open, setOpen] = createSignal(false);
  // null is a valid controlled value ("no date"), so test for undefined rather than using ??.
  const value = () => (props.value !== undefined ? props.value : inner());
  const setValue = (d: Date | null) => { setInner(d); props.onChange?.(d); };
  const text = () => value() ? value()!.toLocaleDateString(props.locale, props.formatOptions ?? { dateStyle: "long" }) : (props.placeholder ?? "Pick a date");
  const select = (d: Date) => { setValue(d); setOpen(false); };
  const dir = useOverlayDir();
  const coarse = useCoarsePointer();
  const isNative = () => props.native === true || ((props.native ?? "auto") === "auto" && coarse());

  const uid = createUniqueId();
  const id = () => props.id ?? `ds-datepicker-${uid}`;
  const textId = `ds-datepicker-${uid}-text`;
  let control: HTMLButtonElement | HTMLInputElement | undefined;

  // A label (aria-label or <label for>) replaces the button's content as its accessible name, which would hide
  // the selected date from screen readers. Name the trigger "<label> <date>" instead by referencing itself and
  // the text (the APG pattern). Without a label the content already is the name, so leave it alone.
  const [hasLabelEl, setHasLabelEl] = createSignal(false);
  onSettled(() => { setHasLabelEl(!!(control as HTMLButtonElement | undefined)?.labels?.length); });
  const labelledBy = () => {
    if (props["aria-labelledby"]) return `${props["aria-labelledby"]} ${textId}`;
    return props["aria-label"] || hasLabelEl() ? `${id()} ${textId}` : undefined;
  };

  // Focus the selected day (or today) rather than the "Previous month" button, as in the APG date picker dialog.
  const focusDay = (e: Event) => {
    e.preventDefault();
    const content = e.currentTarget as HTMLElement;
    (content.querySelector<HTMLElement>('.ds-calendar__day[tabindex="0"]') ?? content).focus({ preventScroll: true });
  };
  // The clear button disappears once clicked; send focus back to the field instead of dropping it on <body>.
  const clear = () => { setValue(null); control?.focus(); };

  const onNativeChange = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const d = fromISODate(input.value);
    const outOfRange = d && ((props.min && toISODate(d) < toISODate(props.min)) || (props.max && toISODate(d) > toISODate(props.max)));
    if (!outOfRange && toISODate(d) !== toISODate(value())) setValue(d);
    // Keep the input in sync when the change is rejected (out of range, or a controlled parent that ignores it).
    queueMicrotask(() => { if (input.value !== toISODate(value())) input.value = toISODate(value()); });
  };
  const openNativePicker = (e: MouseEvent) => {
    // Desktop browsers only open the picker from the small calendar icon; open it from anywhere on the field.
    try { (e.currentTarget as HTMLInputElement).showPicker?.(); } catch { /* not allowed, e.g. cross-origin iframe */ }
  };

  const Face = () => (
    <>
      <CalendarIcon />
      <span id={textId} class="ds-datepicker__text">{text()}</span>
    </>
  );

  return (
    <span class={["ds-datepicker", isNative() && "ds-datepicker--native", props.class]}>
      <Show
        when={isNative()}
        fallback={
          <RtlLocale><KPopover open={open()} onOpenChange={setOpen} placement="bottom-start" gutter={6} modal preventScroll={false}>
            <KPopover.Trigger
              {...rest}
              ref={(el) => { control = el as HTMLButtonElement; }}
              id={id()}
              aria-labelledby={labelledBy()}
              disabled={props.disabled}
              class="ds-datepicker__trigger"
              data-placeholder={value() ? undefined : ""}
            >
              <Face />
            </KPopover.Trigger>
            <KPopover.Portal>
              <KPopover.Content class="ds-datepicker__content" aria-label="Choose date" dir={dir()} onOpenAutoFocus={focusDay}>
                <Calendar value={value()} min={props.min} max={props.max} locale={props.locale} weekStart={props.weekStart} onChange={select} />
              </KPopover.Content>
            </KPopover.Portal>
          </KPopover></RtlLocale>
        }
      >
        <span class="ds-datepicker__field">
          {/* The real control: an invisible native input over the styled face, so the OS picker opens on tap
              while the field keeps the design-system look and formatOptions. */}
          <input
            {...(rest as JSX.InputHTMLAttributes<HTMLInputElement>)}
            ref={(el) => { control = el; }}
            type="date"
            id={id()}
            aria-labelledby={props["aria-labelledby"]}
            name={props.name}
            class="ds-datepicker__native"
            value={toISODate(value())}
            min={toISODate(props.min) || undefined}
            max={toISODate(props.max) || undefined}
            disabled={props.disabled}
            onChange={onNativeChange}
            onClick={openNativePicker}
          />
          <span class="ds-datepicker__face" aria-hidden="true" data-placeholder={value() ? undefined : ""}><Face /></span>
        </span>
      </Show>
      <Show when={props.name && !isNative()}>
        <input type="hidden" name={props.name} value={toISODate(value())} />
      </Show>
      <Show when={props.clearable && value() && !props.disabled}>
        <button type="button" class="ds-datepicker__clear" aria-label="Clear date" onClick={clear}>×</button>
      </Show>
    </span>
  );
}
