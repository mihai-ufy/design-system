import "./RelativeTimeCard.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Tooltip } from "./Tooltip";

export interface RelativeTimeCardProps extends JSX.TimeHTMLAttributes<HTMLTimeElement> {
  /** The moment to show: a Date, an ISO string or a timestamp in ms. Anything else (null, a boolean, an object) is not a date. */
  date: Date | string | number;
  /** BCP 47 locale for the relative text and the tooltip's date (default: the runtime's default locale). */
  locale?: string;
  /**
   * Reference "now" for the relative text (default `Date.now()`, read whenever the text is computed: at render and
   * when `date` or `locale` change). The text doesn't tick; pass a `now` you update to keep it current. A non-finite
   * `now` (NaN, Infinity, an invalid Date) reads as `Date.now()`, so the text is never blank.
   */
  now?: Date | number;
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1],
];

/** `date` relative to `now` in the largest unit it reaches ("3 hours ago", "yesterday"); a month is 30 days, a year 365. "" for a non-finite date or `now`; an unusable locale falls back to the runtime default. */
export function formatRelative(date: Date, now: Date | number, locale?: string) {
  const t = date.getTime(), n = +now;
  if (!Number.isFinite(t) || !Number.isFinite(n)) return "";
  const diff = Math.round((t - n) / 1000);
  let i = UNITS.findIndex(([, secs]) => Math.abs(diff) >= secs);
  if (i < 0) i = UNITS.length - 1;
  // Rounding up to the next unit's count promotes instead of saying "60 minutes ago" or "24 hours ago".
  while (i > 0 && Math.abs(Math.round(diff / UNITS[i][1])) >= UNITS[i - 1][1] / UNITS[i][1]) i--;
  const [unit, secs] = UNITS[i];
  const value = Math.round(diff / secs);
  try { return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(value, unit); }
  catch { return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(value, unit); }
}

/**
 * Relative time ("3 hours ago") in a focusable `<time>`, with the full date and time in a toggletip: hover or focus opens it, and a click or tap pins it open (the exact date is found nowhere else, and touch has no hover).
 * Both use dir="auto" so locale text keeps its own direction inside an RTL page. Other attributes go on the `<time>`
 * (class is merged), but its tabindex (0) and datetime can't be overridden and children are ignored. An unparseable
 * `date`, or one that is not a Date, string or number, renders nothing instead of throwing.
 */
export function RelativeTimeCard(props: RelativeTimeCardProps) {
  const rest = omit(props, "date", "locale", "now", "class");
  // Only a Date, a string or a number is a date: `new Date(null)` is the epoch and `new Date(true)` is 1ms past it,
  // so a missing date from an API would otherwise render as a plausible "54 years ago" instead of nothing.
  const d = () => (props.date instanceof Date || typeof props.date === "string" || typeof props.date === "number"
    ? new Date(props.date) : new Date(Number.NaN));
  const valid = () => Number.isFinite(d().getTime());
  // A non-finite or non-Date/number now (a string, a boolean, an invalid Date) would leave a focusable <time> with no text, or
  // read as the epoch; only a finite number or a Date counts, the rest reads as the default instead.
  const now = () => { const n = props.now instanceof Date ? +props.now : typeof props.now === "number" ? props.now : Number.NaN; return Number.isFinite(n) ? n : Date.now(); };
  const exact = () => {
    try { return d().toLocaleString(props.locale, { dateStyle: "full", timeStyle: "short" }); }
    catch { return d().toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" }); }
  };
  return (
    <Show when={valid()}>
      {/* toggle: a tap or click pins the exact date open until Escape or a press outside, as on a touch screen there is no hover and a plain click would close the tooltip the tap just opened. */}
      <Tooltip toggle content={<span dir="auto">{exact()}</span>}>
        <time dir="auto" {...rest} tabindex="0" datetime={d().toISOString()} class={["ds-reltime", props.class]}>
          {formatRelative(d(), now(), props.locale)}
        </time>
      </Tooltip>
    </Show>
  );
}
