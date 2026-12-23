import "./DatePicker.css";
import { createSignal, createUniqueId, omit, onCleanup, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Calendar } from "./Calendar";
import { callHandler } from "./callHandler";
import { createDialog, DialogContent, DialogPortal } from "./dialog";
import { createFloating } from "./floating";
import { useOverlayDir } from "./overlayDir";
import { useControllable } from "./useControllable";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { calendar as calendarGlyph, x } from "@neaguio/design-system-icons/glyphs";

/**
 * `class` goes on the root span (which also holds the clear button and, with `name`, a hidden input). `id` (default
 * generated), aria-*, `style` and other attributes go on the trigger button, or on the date input in native mode, where
 * an `onClick` is not called.
 */
export interface DatePickerProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value" | "children" | "name"> {
  /** Selected date (controlled). Use null for "no date". Picking or clearing only calls onChange; the field keeps this value until you update it. */
  value?: Date | null;
  /** Initial date when uncontrolled. Default null. */
  defaultValue?: Date | null;
  /** Called with the picked date (at local midnight), or null when cleared; also when controlled. */
  onChange?: (date: Date | null) => void;
  /** Text shown when no date is selected. Default "Pick a date". */
  placeholder?: string;
  /** Disables the trigger (or the native input) and hides the clear button. Default false; only boolean `true` counts. */
  disabled?: boolean;
  /** Earliest selectable day (the time is ignored): earlier days are disabled in the calendar and rejected by the native input. */
  min?: Date;
  /** Latest selectable day (the time is ignored): later days are disabled in the calendar and rejected by the native input. */
  max?: Date;
  /** BCP 47 locale for the field text and the calendar. Default: the browser's. The native picker uses the device's language. */
  locale?: string;
  /** First day of the calendar week: 0 Sunday, 1 Monday. Default 0. The native picker ignores it. */
  weekStart?: 0 | 1;
  /** Intl.DateTimeFormat options used to format the field text. Default { dateStyle: "long" }. */
  formatOptions?: Intl.DateTimeFormatOptions;
  /** Show a "Clear date" button while a date is set and the field isn't disabled; clearing focuses the field. Default false; only boolean `true` counts. */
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
/** Local calendar date as `YYYY-MM-DD` (the `<input type="date">` value format); "" for null or undefined. */
export const toISODate = (d: Date | null | undefined) => (d instanceof Date && Number.isFinite(d.getTime()) ? `${String(d.getFullYear()).padStart(4, "0")}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "");
/** Parses `YYYY-MM-DD` as a local date; null for empty or malformed input and for days that don't exist (2024-02-30). */
export const fromISODate = (s: string) => {
  const m = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  d.setFullYear(+m[1]); // years 0-99 would otherwise map to 1900-1999
  return d.getMonth() === +m[2] - 1 ? d : null;
};

/** A real date: a non-Date or an invalid Date reads as unset, so it shows the placeholder instead of "Invalid Date". */
const validDate = (d: unknown): d is Date => d instanceof Date && Number.isFinite(d.getTime());
const dayOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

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

const CalendarIcon = () => <Icon name="calendar" fallback={calendarGlyph} size="sm" class="ds-datepicker__icon" />;

export function DatePicker(props: DatePickerProps) {
  const rest = omit(props, "value", "defaultValue", "onChange", "placeholder", "disabled", "min", "max", "locale", "weekStart", "formatOptions", "clearable", "native", "name", "class", "id", "aria-labelledby");
  const [value, setValue] = useControllable<Date | null>(() => props.value, props.defaultValue ?? null, (d) => props.onChange?.(d));
  const current = () => (validDate(value()) ? value()! : null);
  // A max before the min is an empty range that would reject every date; keep min and drop max.
  const min = () => (validDate(props.min) ? props.min : undefined);
  const max = () => (validDate(props.max) && (!min() || dayOf(props.max) >= dayOf(min()!)) ? props.max : undefined);
  const popup = createDialog({ open: () => undefined });
  const [panel, setPanel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const formatValue = (d: Date) => {
    try { return d.toLocaleDateString(props.locale, props.formatOptions ?? { dateStyle: "long" }); }
    catch { try { return d.toLocaleDateString(props.locale, { dateStyle: "long" }); } catch { return d.toLocaleDateString(undefined, { dateStyle: "long" }); } }
  };
  const text = () => (current() ? formatValue(current()!) : props.placeholder?.trim() ? props.placeholder : "Pick a date");
  const select = (d: Date) => { setValue(d); popup.setOpen(false); };
  const dir = useOverlayDir();
  createFloating(popup.trigger, panel, () => ({ placement: "bottom-start", gutter: 6, dir: dir() }));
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
  onSettled(() => { setHasLabelEl(!!control?.labels?.length); });
  const labelledBy = () => {
    if (props["aria-labelledby"]) return `${props["aria-labelledby"]} ${textId}`;
    return props["aria-label"] || hasLabelEl() ? `${id()} ${textId}` : undefined;
  };

  // Focus the calendar's tab stop (the selected day, else today, moved into min/max) rather than the "Previous month"
  // button, as in the APG date picker dialog.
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
    const outOfRange = !!d && ((min() && toISODate(d) < toISODate(min())) || (max() && toISODate(d) > toISODate(max())));
    if (!outOfRange && toISODate(d) !== toISODate(current())) setValue(d);
    // Keep the input in sync when the change is rejected (out of range, or a controlled parent that ignores it).
    queueMicrotask(() => { if (input.value !== toISODate(current())) input.value = toISODate(current()); });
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
          <>
            <button
              {...rest}
              {...popup.triggerProps}
              ref={(el) => { control = el; popup.triggerProps.ref(el); }}
              onClick={(e) => { callHandler(props.onClick, e); popup.triggerProps.onClick(); }}
              type="button"
              id={id()}
              aria-labelledby={labelledBy()}
              disabled={props.disabled === true}
              class="ds-datepicker__trigger"
              data-placeholder={current() ? undefined : ""}
              {...popup.triggerState()}
            >
              <Face />
            </button>
            <DialogPortal dialog={popup} nested>
              <DialogContent
                dialog={popup}
                lockScroll={false}
                ref={setPanel}
                class="ds-datepicker__content"
                aria-label="Choose date"
                dir={dir()}
                onOpenAutoFocus={focusDay}
              >
                <Calendar value={current()} min={min()} max={max()} locale={props.locale} weekStart={props.weekStart} onChange={select} />
              </DialogContent>
            </DialogPortal>
          </>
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
            value={toISODate(current())}
            min={toISODate(min()) || undefined}
            max={toISODate(max()) || undefined}
            disabled={props.disabled === true}
            onChange={onNativeChange}
            onClick={openNativePicker}
          />
          <span class="ds-datepicker__face" aria-hidden="true" data-placeholder={current() ? undefined : ""}><Face /></span>
        </span>
      </Show>
      <Show when={props.name && !isNative()}>
        <input type="hidden" name={props.name} value={toISODate(current())} />
      </Show>
      <Show when={props.clearable === true && current() && props.disabled !== true}>
        <button type="button" class="ds-datepicker__clear" aria-label="Clear date" onClick={clear}><Icon name="x" fallback={x} size="xs" /></button>
      </Show>
    </span>
  );
}
