import "./RelativeTimeCard.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Tooltip } from "./Tooltip";

export interface RelativeTimeCardProps extends JSX.TimeHTMLAttributes<HTMLTimeElement> {
  /** The moment to show: a Date, an ISO string or a timestamp in ms (anything `new Date()` accepts). */
  date: Date | string | number;
  /** BCP 47 locale for the relative text and the tooltip's date (default: the runtime's default locale). */
  locale?: string;
  /**
   * Reference "now" for the relative text (default `Date.now()`, read whenever the text is computed: at render and
   * when `date` or `locale` change). The text doesn't tick; pass a `now` you update to keep it current.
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
 * Relative time ("3 hours ago") in a focusable `<time>`, with the full date and time in a Tooltip on hover or focus.
 * Both use dir="auto" so locale text keeps its own direction inside an RTL page. Other attributes go on the `<time>`
 * (class is merged), but its tabindex (0) and datetime can't be overridden and children are ignored. An unparseable
 * `date` renders nothing instead of throwing.
 */
export function RelativeTimeCard(props: RelativeTimeCardProps) {
  const rest = omit(props, "date", "locale", "now", "class");
  const d = () => new Date(props.date);
  const valid = () => Number.isFinite(d().getTime());
  const exact = () => {
    try { return d().toLocaleString(props.locale, { dateStyle: "full", timeStyle: "short" }); }
    catch { return d().toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" }); }
  };
  return (
    <Show when={valid()}>
      <Tooltip content={<span dir="auto">{exact()}</span>}>
        <time dir="auto" {...rest} tabindex="0" datetime={d().toISOString()} class={["ds-reltime", props.class]}>
          {formatRelative(d(), props.now ?? Date.now(), props.locale)}
        </time>
      </Tooltip>
    </Show>
  );
}
