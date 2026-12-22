import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { mount, settle } from "./helpers";
import { RelativeTimeCard, formatRelative } from "../packages/core/src/components/RelativeTimeCard";

const NOW = new Date("2024-06-15T12:00:00Z");
const ago = (s: number) => new Date(+NOW - s * 1000);
const attrs = (el: Element) => [...el.attributes].map((a) => a.name).sort();

describe("formatRelative", () => {
  it.each<[number, string, (Date | number)?, string?]>([
    [-30, "30 seconds ago"],
    [-59, "59 seconds ago"],
    [-60, "1 minute ago"],
    [-3 * 3600, "3 hours ago"],
    [-2 * 3600, "2 hours ago", +NOW],
    [-2 * 3600, "vor 2 Stunden", NOW, "de"],
    [-86400, "yesterday"],
    [-2 * 86400, "2 days ago"],
    [-604800, "last week"],
    [-2592000, "last month"],
    [-31536000, "last year"],
    [-3 * 31536000, "3 years ago"],
    [3 * 3600, "in 3 hours"],
    [90, "in 2 minutes"],
    [0, "now"],
    // Rounding up to the next unit's count promotes instead of saying "60 minutes ago".
    [-3599, "1 hour ago"], [-86399, "yesterday"], [-604799, "last week"], [-2591999, "4 weeks ago"], [-31535999, "12 months ago"],
    [3599, "in 1 hour"], [86399, "tomorrow"], [604799, "next week"], [2591999, "in 4 weeks"], [31535999, "in 12 months"],
    [-89 * 60, "1 hour ago"],
  ])("%i s -> %s", (s, out, now = NOW, locale = "en") => {
    expect(formatRelative(new Date(+NOW + s * 1000), now, locale)).toBe(out);
  });
});

describe("RelativeTimeCard", () => {
  it("an unparseable or non-date date renders nothing instead of throwing, a degenerate now falls back to Date.now(), and a bad locale falls back", () => {
    expect(formatRelative(new Date("not a date"), NOW, "en")).toBe("");
    expect(formatRelative(ago(3600), Number.NaN, "en")).toBe("");
    expect(formatRelative(ago(3600), NOW, "not a locale")).toBe("1 hour ago");
    expect(mount(() => <RelativeTimeCard date="not a date" now={NOW} locale="en" />).container.querySelector("time")).toBeNull();
    // `new Date(null)` is the epoch and `new Date(true)` is 1ms past it: neither is a date, so neither renders.
    for (const bad of [null, undefined, true, {}, []] as unknown[])
      expect(mount(() => <RelativeTimeCard date={bad} now={NOW} locale="en" />).container.querySelector("time")).toBeNull();
    // A non-finite now must not leave a focusable <time> with no text; it reads as Date.now() (some non-empty text).
    // A string or boolean is not a Date or a number either: neither coerces to a reference time (a string timestamp or `true` would read as the epoch).
    for (const bad of [Number.NaN, Infinity, -Infinity, new Date("bad"), "1718452800000", true] as unknown[])
      expect(mount(() => <RelativeTimeCard date={ago(3600)} now={bad} locale="en" />).container.querySelector("time")!.textContent.length).toBeGreaterThan(0);
    // ...while a finite now of 0 is a real reference, not a missing one.
    expect(mount(() => <RelativeTimeCard date={ago(3600)} now={0} locale="en" />).container.querySelector("time")!.textContent).toBe("in 54 years");
    expect(mount(() => <RelativeTimeCard date={ago(3600)} now={NOW} locale="not a locale" />).container.querySelector("time")!.textContent).toBe("1 hour ago");
  });

  it.each<[string, Date | string | number, Date, string]>([
    ["a Date", ago(3 * 3600), ago(3 * 3600), "3 hours ago"],
    ["an ISO string", ago(2 * 86400).toISOString(), ago(2 * 86400), "2 days ago"],
    ["a timestamp", +ago(60), ago(60), "1 minute ago"],
    // An epoch timestamp is a real date, unlike a null or boolean.
    ["an epoch timestamp", 0, new Date(0), "54 years ago"],
  ])("renders %s as a <time> with its ISO datetime and the relative text; its own props don't leak", (_, date, at, text) => {
    const t = mount(() => <RelativeTimeCard date={date} now={NOW} locale="en" />).container.querySelector("time")!;
    expect(t.textContent).toBe(text);
    expect(t.getAttribute("datetime")).toBe(at.toISOString());
    expect(t.className).toBe("ds-reltime");
    expect(t.getAttribute("tabindex")).toBe("0");
    expect(t.getAttribute("dir")).toBe("auto");
    expect(attrs(t)).toEqual(["class", "datetime", "dir", "tabindex"]);
  });

  it("is a Tab stop whose tooltip shows the full date, described by it while open; class merges, attributes pass through, tabindex and datetime stay fixed", async () => {
    const date = ago(3 * 3600);
    const { container, user } = mount(() => (
      <RelativeTimeCard date={date} now={NOW} locale="en" class="mine" id="t1" title="Posted" dir="ltr" tabindex="-1" datetime="x">kid</RelativeTimeCard>
    ));
    const t = container.querySelector("time")!;
    expect(t.className).toBe("ds-reltime mine");
    expect(t.id).toBe("t1");
    expect(t.title).toBe("Posted");
    expect(t.getAttribute("dir")).toBe("ltr");
    expect(t.getAttribute("tabindex")).toBe("0");
    expect(t.getAttribute("datetime")).toBe(date.toISOString());
    expect(t.textContent).toBe("3 hours ago");
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    await user.tab(); await new Promise((r) => setTimeout(r, 20)); await settle();
    expect(document.activeElement).toBe(t);
    const tip = document.querySelector('[role="tooltip"]')!;
    expect(tip.textContent).toBe(date.toLocaleString("en", { dateStyle: "full", timeStyle: "short" }));
    // locale text keeps its own direction inside an RTL page ("3 hours ago", not "hours ago 3")
    expect(tip.querySelector('[dir="auto"]')).not.toBeNull();
    expect(t.getAttribute("aria-describedby")).toBe(tip.id);
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(t.hasAttribute("aria-describedby")).toBe(false);
    // A click pins the exact date open (touch has no hover), until Escape.
    await user.click(t); await settle();
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe(date.toLocaleString("en", { dateStyle: "full", timeStyle: "short" }));
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it("now defaults to Date.now(), read when the text is computed; the text follows changes to date, now and locale", () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(+NOW);
    try {
      const [date, setDate] = createSignal<Date | string>(ago(2 * 3600));
      const [now, setNow] = createSignal<number | undefined>(undefined);
      const [locale, setLocale] = createSignal("en");
      const t = mount(() => <RelativeTimeCard date={date()} now={now()} locale={locale()} />).container.querySelector("time")!;
      expect(t.textContent).toBe("2 hours ago");
      clock.mockReturnValue(+NOW + 3600e3);
      setLocale("de"); flush();
      expect(t.textContent).toBe("vor 3 Stunden");
      setNow(+NOW); flush();
      expect(t.textContent).toBe("vor 2 Stunden");
      setDate(ago(60).toISOString()); flush();
      expect(t.textContent).toBe("vor 1 Minute");
      expect(t.getAttribute("datetime")).toBe(ago(60).toISOString());
    } finally { clock.mockRestore(); }
  });
});
