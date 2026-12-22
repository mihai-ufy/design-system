import "./Calendar.css";
import { createEffect, createSignal, For, omit, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { Icon } from "../icons/Icon";
import { chevronLeft, chevronRight } from "../icons/glyphs";
import { isRtl } from "./roving";

export interface CalendarProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Selected date (controlled). */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  min?: Date;
  max?: Date;
  /** 0 = Sunday, 1 = Monday. */
  weekStart?: 0 | 1;
  locale?: string;
}

/** A class value with no degenerate entries: a non-blank string, or an array with its non-string/blank entries dropped. A number such as `class={123}` draws no class at all. */
function cleanClass(value: unknown): string | string[] | undefined {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const cleaned: string[] = [];
    for (const entry of value) {
      const c = cleanClass(entry);
      if (typeof c === "string") cleaned.push(c);
      else if (c) cleaned.push(...c);
    }
    return cleaned.length ? cleaned : undefined;
  }
  return undefined;
}
/** A non-blank string, or undefined: a blank or non-string `id`, `title` or `aria-label` draws nothing. */
const usable = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
/** A real date: a non-Date or an invalid Date reads as unset, so it can never disable every day or crash formatting. */
const validDate = (d: unknown): d is Date => d instanceof Date && Number.isFinite(d.getTime());
const same = (a?: Date | null, b?: Date | null) => !!a && !!b && day(a).getTime() === day(b).getTime();
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function Calendar(props: CalendarProps) {
  const rest = omit(props, "value", "defaultValue", "onChange", "min", "max", "weekStart", "locale", "class");
  const [selected, select] = useControllable<Date | null>(() => props.value, props.defaultValue ?? null, (d) => { if (d && typeof props.onChange === "function") props.onChange(d); });
  const selectedDate = () => (validDate(selected()) ? selected()! : null);
  // A max before the min is an empty range that would disable every day; keep min and drop max.
  const min = () => (validDate(props.min) ? day(props.min) : undefined);
  const max = () => (validDate(props.max) && (!min() || day(props.max) >= min()!) ? day(props.max) : undefined);
  const beforeMin = (d: Date) => !!min() && day(d) < min()!;
  const afterMax = (d: Date) => !!max() && day(d) > max()!;
  const disabled = (d: Date) => beforeMin(d) || afterMax(d);
  const clamp = (d: Date) => day(beforeMin(d) ? min()! : afterMax(d) ? max()! : d);
  const [focus, setFocusRaw] = createSignal(untrack(() => clamp(selectedDate() ?? new Date())));
  /** Keeps the roving tab stop on an enabled day. */
  const setFocus = (d: Date) => setFocusRaw(clamp(d));
  createEffect(() => selectedDate()?.getTime(), (t) => { const d = selectedDate(); if (d && t) setFocusRaw(clamp(d)); });
  /** Only 0 (Sunday) and 1 (Monday) are first days; anything else reads as Sunday. */
  const ws = () => (props.weekStart === 1 ? 1 : 0);
  /** An unusable locale or option falls back to the runtime locale and plain options instead of throwing. */
  const fmt = (d: Date, options: Intl.DateTimeFormatOptions) => {
    try { return d.toLocaleDateString(props.locale, options); }
    catch { try { return d.toLocaleDateString(undefined, options); } catch { return d.toLocaleDateString(undefined, { dateStyle: "long" }); } }
  };
  /** First day of the week containing d. */
  const weekOf = (d: Date) => add(d, -((d.getDay() - ws() + 7) % 7));

  const days = () => {
    const f = focus();
    const start = weekOf(new Date(f.getFullYear(), f.getMonth(), 1));
    return Array.from({ length: 42 }, (_, i) => add(start, i));
  };
  const weekdays = () =>
    Array.from({ length: 7 }, (_, i) => add(new Date(2023, 0, 1), i + ws())).map((d) => ({
      short: fmt(d, { weekday: "narrow" }),
      long: fmt(d, { weekday: "long" }),
    }));
  const prevDisabled = () => { const m = min(); return !!m && new Date(focus().getFullYear(), focus().getMonth(), 0) < m; };
  const nextDisabled = () => { const x = max(); return !!x && new Date(focus().getFullYear(), focus().getMonth() + 1, 1) > x; };
  const shiftMonth = (n: number) => { const f = focus(); setFocus(new Date(f.getFullYear(), f.getMonth() + n, 1)); };
  const shift = (d: Date, months: number, years = 0) => {
    const target = new Date(d.getFullYear() + years, d.getMonth() + months, 1);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
  };
  let grid!: HTMLDivElement;
  const move = (d: Date) => {
    setFocus(d);
    queueMicrotask(() => grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
  };
  /**
   * A pressed day takes focus. The day buttons stay mounted by position, so when the grid moves to the pressed day's
   * month the button that was pressed shows another day (a disabled one drops focus): focus goes to the tab stop,
   * unless it has moved on (a DatePicker gives it back to its trigger) or the calendar is closing.
   */
  const press = (from: HTMLElement, d: Date) => {
    setFocus(d);
    if (!disabled(d)) select(d);
    queueMicrotask(() => {
      const a = document.activeElement;
      if ((a && a !== from && a !== document.body) || grid.closest("[data-closed], [inert]")) return;
      grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    });
  };
  const onKey = (e: KeyboardEvent) => {
    const rtl = isRtl(e.currentTarget as Element);
    const f = focus();
    const k: Record<string, Date> = {
      ArrowLeft: add(f, rtl ? 1 : -1), ArrowRight: add(f, rtl ? -1 : 1), ArrowUp: add(f, -7), ArrowDown: add(f, 7),
      PageUp: shift(f, e.shiftKey ? 0 : -1, e.shiftKey ? -1 : 0),
      PageDown: shift(f, e.shiftKey ? 0 : 1, e.shiftKey ? 1 : 0),
      Home: weekOf(f),
      End: add(weekOf(f), 6),
    };
    if (k[e.key]) { e.preventDefault(); move(k[e.key]); }
  };

  return (
    <div {...rest}
      // Explicit after `rest`: a forwarded blank or non-string `id`/`title`/`aria-label` never lands.
      id={usable(props.id)} title={usable(props.title)} aria-label={usable(props["aria-label"])}
      class={["ds-calendar", cleanClass(props.class)]}>
      <div class="ds-calendar__header">
        <button type="button" class="ds-calendar__nav" aria-label="Previous month" disabled={prevDisabled()} onClick={() => shiftMonth(-1)}><Icon name="chevron-left" fallback={chevronLeft} size="sm" class="ds-calendar__nav-icon" /></button>
        <div class="ds-calendar__title" aria-live="polite">
          {fmt(focus(), { month: "long", year: "numeric" })}
        </div>
        <button type="button" class="ds-calendar__nav" aria-label="Next month" disabled={nextDisabled()} onClick={() => shiftMonth(1)}><Icon name="chevron-right" fallback={chevronRight} size="sm" class="ds-calendar__nav-icon" /></button>
      </div>
      <div ref={grid} class="ds-calendar__grid" role="grid" aria-label="Calendar" onKeyDown={onKey}>
        <div role="row" class="ds-calendar__row">
          <For each={weekdays()}>{(w) => <span role="columnheader" class="ds-calendar__weekday" aria-label={w.long}>{w.short}</span>}</For>
        </div>
        <For each={[0, 1, 2, 3, 4, 5]}>{(r) => (
          <div role="row" class="ds-calendar__row">
            <For each={days().slice(r * 7, r * 7 + 7)} keyed={false}>{(cell) => (
              <button
                type="button" role="gridcell" class="ds-calendar__day"
                tabindex={same(cell(), focus()) ? 0 : -1}
                aria-selected={same(cell(), selectedDate()) ? "true" : "false"}
                aria-current={same(cell(), new Date()) ? "date" : undefined}
                aria-label={fmt(cell(), { dateStyle: "full" })}
                disabled={disabled(cell())}
                data-outside={cell().getMonth() !== focus().getMonth() ? "" : undefined}
                onClick={(e) => press(e.currentTarget, cell())}
              >{cell().getDate()}</button>
            )}</For>
          </div>
        )}</For>
      </div>
    </div>
  );
}
