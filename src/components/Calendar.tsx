import "./Calendar.css";
import { createSignal, For, omit, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { Icon } from "../icons";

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

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a?: Date | null, b?: Date | null) => !!a && !!b && day(a).getTime() === day(b).getTime();
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function Calendar(props: CalendarProps) {
  const rest = omit(props, "value", "defaultValue", "onChange", "min", "max", "weekStart", "locale", "class");
  const [selected, select] = useControllable<Date | null>(() => props.value, props.defaultValue ?? null, (d) => d && props.onChange?.(d));
  const clamp = (d: Date) => {
    if (props.min && day(d) < day(props.min)) return day(props.min);
    if (props.max && day(d) > day(props.max)) return day(props.max);
    return day(d);
  };
  const [focus, setFocusRaw] = createSignal(untrack(() => clamp(selected() ?? new Date())));
  /** Keeps the roving tab stop on an enabled day. */
  const setFocus = (d: Date) => setFocusRaw(clamp(d));
  const ws = () => props.weekStart ?? 0;
  const disabled = (d: Date) => (!!props.min && day(d) < day(props.min)) || (!!props.max && day(d) > day(props.max));

  const days = () => {
    const f = focus();
    const first = new Date(f.getFullYear(), f.getMonth(), 1);
    const start = add(first, -((first.getDay() - ws() + 7) % 7));
    return Array.from({ length: 42 }, (_, i) => add(start, i));
  };
  const weekdays = () =>
    Array.from({ length: 7 }, (_, i) => add(new Date(2023, 0, 1), i + ws())).map((d) => ({
      short: d.toLocaleDateString(props.locale, { weekday: "narrow" }),
      long: d.toLocaleDateString(props.locale, { weekday: "long" }),
    }));
  const pick = (d: Date) => {
    if (disabled(d)) return;
    select(d);
  };
  const shiftMonth = (n: number) => { const f = focus(); setFocus(new Date(f.getFullYear(), f.getMonth() + n, 1)); };
  let grid!: HTMLDivElement;
  const move = (d: Date) => {
    setFocus(d);
    queueMicrotask(() => grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
  };
  const onKey = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
    const f = focus();
    const k: Record<string, Date> = {
      ArrowLeft: add(f, rtl ? 1 : -1), ArrowRight: add(f, rtl ? -1 : 1), ArrowUp: add(f, -7), ArrowDown: add(f, 7),
      PageUp: new Date(f.getFullYear(), f.getMonth() - 1, f.getDate()),
      PageDown: new Date(f.getFullYear(), f.getMonth() + 1, f.getDate()),
      Home: add(f, -((f.getDay() - ws() + 7) % 7)),
      End: add(f, 6 - ((f.getDay() - ws() + 7) % 7)),
    };
    if (k[e.key]) { e.preventDefault(); move(k[e.key]); }
  };

  return (
    <div {...rest} class={["ds-calendar", props.class]}>
      <div class="ds-calendar__header">
        <button type="button" class="ds-calendar__nav" aria-label="Previous month" onClick={() => shiftMonth(-1)}><Icon name="chevron-left" size="sm" class="ds-calendar__nav-icon" /></button>
        <div class="ds-calendar__title" aria-live="polite">
          {focus().toLocaleDateString(props.locale, { month: "long", year: "numeric" })}
        </div>
        <button type="button" class="ds-calendar__nav" aria-label="Next month" onClick={() => shiftMonth(1)}><Icon name="chevron-right" size="sm" class="ds-calendar__nav-icon" /></button>
      </div>
      <div ref={grid} class="ds-calendar__grid" role="grid" aria-label="Calendar" onKeyDown={onKey}>
        <div role="row" class="ds-calendar__row">
          <For each={weekdays()}>{(w) => <span role="columnheader" class="ds-calendar__weekday" aria-label={w.long}>{w.short}</span>}</For>
        </div>
        <For each={[0, 1, 2, 3, 4, 5]}>{(r) => (
          <div role="row" class="ds-calendar__row">
            <For each={days().slice(r * 7, r * 7 + 7)}>{(d) => (
              <button
                type="button" role="gridcell" class="ds-calendar__day"
                tabindex={same(d, focus()) ? 0 : -1}
                aria-selected={same(d, selected()) ? "true" : "false"}
                aria-current={same(d, new Date()) ? "date" : undefined}
                aria-label={d.toLocaleDateString(props.locale, { dateStyle: "full" })}
                disabled={disabled(d)}
                data-outside={d.getMonth() !== focus().getMonth() ? "" : undefined}
                onClick={() => { setFocus(d); pick(d); }}
              >{d.getDate()}</button>
            )}</For>
          </div>
        )}</For>
      </div>
    </div>
  );
}
