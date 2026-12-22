import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { DatePicker, fromISODate, toISODate, type DatePickerProps } from "../packages/core/src/components/DatePicker";
import { DirectionProvider } from "../packages/core/src/components/Direction";
import { Field } from "../packages/core/src/components/Field";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-datepicker__trigger")!;
const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input.ds-datepicker__native")!;
/** The trigger, or the native input in native mode. */
const control = (c: HTMLElement, native: boolean) => (native ? input(c) : trigger(c));
const text = (c: HTMLElement) => c.querySelector(".ds-datepicker__text")!.textContent;
const day = (n: number) => document.body.querySelectorAll<HTMLButtonElement>(".ds-calendar__day:not([data-outside])")[n - 1];
const d = new Date(2024, 4, 15);

describe("DatePicker", () => {
  it.each(
    [
      { props: {}, shown: "Pick a date", empty: true },
      { props: { placeholder: "Choose" }, shown: "Choose", empty: true },
      { props: { placeholder: "Choose", defaultValue: d, locale: "en-US" }, shown: "May 15, 2024", empty: false },
      { props: { defaultValue: d, locale: "de-DE" }, shown: "15. Mai 2024", empty: false },
      { props: { defaultValue: d, locale: "en-US", formatOptions: { year: "numeric", month: "2-digit", day: "2-digit" } }, shown: "05/15/2024", empty: false },
      // Degenerate props read as unset instead of throwing or printing "Invalid Date": an unusable locale or
      // formatOptions falls back, a blank placeholder to the default, an invalid or non-Date value to no date.
      { props: { defaultValue: d, locale: "not-a-locale!!" }, shown: "May 15, 2024", empty: false },
      { props: { defaultValue: d, locale: "en-US", formatOptions: { weekday: "nonsense" } as DatePickerProps["formatOptions"] }, shown: "May 15, 2024", empty: false },
      { props: { placeholder: "   " }, shown: "Pick a date", empty: true },
      { props: { defaultValue: new Date(Number.NaN), locale: "en-US" }, shown: "Pick a date", empty: true },
      { props: { defaultValue: "2024-05-15" as unknown as Date, locale: "en-US" }, shown: "Pick a date", empty: true },
    ].flatMap((c) => [false, true].map((native) => ({ ...c, native }))) as { props: DatePickerProps; shown: string; empty: boolean; native: boolean }[],
  )("native $native: shows $shown (placeholder until a date is set, then the date in locale and formatOptions)", ({ props, shown, empty, native }) => {
    const { container } = mount(() => <DatePicker native={native} {...props} />);
    expect(text(container)).toBe(shown);
    const face = container.querySelector(native ? ".ds-datepicker__face" : ".ds-datepicker__trigger")!;
    expect(face.hasAttribute("data-placeholder")).toBe(empty);
  });

  it.each([
    { open: "click", close: "click", props: { defaultValue: d }, focused: () => "Wednesday, May 15, 2024", dir: "ltr" as const, onClick: vi.fn() },
    { open: "{Enter}", close: "{Escape}", props: {}, focused: () => new Date().toLocaleDateString("en-US", { dateStyle: "full" }), dir: "ltr" as const, onClick: undefined },
    { open: " ", close: "{Escape}", props: { min: new Date(2099, 0, 10) }, focused: () => "Saturday, January 10, 2099", dir: "rtl" as const, onClick: undefined },
  ])(
    "$open opens a modal 'Choose date' dialog focused on the selected day, else today kept within min ($dir), Tab stays inside; $close closes it and focus goes back to the trigger",
    async ({ open, close, props, focused, dir, onClick }) => {
      const { container, user } = mount(() => <DirectionProvider direction={dir}><DatePicker locale="en-US" onClick={onClick} {...props} /></DirectionProvider>);
      const t = trigger(container);
      expect(t.getAttribute("aria-haspopup")).toBe("dialog");
      expect(t.getAttribute("aria-expanded")).toBe("false");
      expect(t.hasAttribute("aria-controls")).toBe(false);
      if (open === "click") await user.click(t);
      else { t.focus(); await user.keyboard(open); }
      await settle();
      const content = document.body.querySelector<HTMLElement>(".ds-datepicker__content")!;
      expect(t.getAttribute("aria-expanded")).toBe("true");
      expect(t.getAttribute("aria-controls")).toBe(content.id);
      expect(content.getAttribute("role")).toBe("dialog");
      expect(content.getAttribute("aria-label")).toBe("Choose date");
      expect(content.getAttribute("dir")).toBe(dir);
      expect(content.querySelector(".ds-calendar")).not.toBeNull();
      await vi.waitFor(() => expect(document.activeElement!.getAttribute("aria-label")).toBe(focused()));
      // Modal: the page is hidden from screen readers and Tab wraps inside, but the page still scrolls.
      expect(t.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(document.documentElement.style.overflow).toBe("");
      const focusedDay = document.activeElement;
      // A nav whose month is entirely outside min/max is disabled, so Tab skips it (e.g. the rtl case, whose min
      // is in the focused month): Tab walks the enabled navs in DOM order, then wraps back to the day.
      const navs = [...content.querySelectorAll<HTMLButtonElement>(".ds-calendar__nav")].filter((b) => !b.disabled);
      await user.tab();
      expect(document.activeElement).toBe(navs[0] ?? focusedDay);
      await user.tab();
      expect(document.activeElement).toBe(navs[1] ?? focusedDay);
      if (navs.length > 1) { await user.tab(); expect(document.activeElement).toBe(focusedDay); }
      if (close === "click") await user.click(t);
      else await user.keyboard(close);
      await settle();
      expect(t.getAttribute("aria-expanded")).toBe("false");
      expect(t.hasAttribute("aria-controls")).toBe(false);
      expect(t.closest('[aria-hidden="true"]')).toBeNull();
      expect(document.activeElement).toBe(t);
      if (onClick) expect(onClick).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    { controlled: false, shown: "May 20, 2024" },
    { controlled: true, shown: "May 15, 2024" },
  ])(
    "controlled $controlled: picking a day (Monday-first, within min/max) calls onChange and closes, then shows $shown; the closing calendar takes no presses",
    async ({ controlled, shown }) => {
      useStyles("packages/core/src/components/DatePicker.css");
      const onChange = vi.fn();
      const [v, setV] = createSignal<Date | null>(d);
      const { container, user } = mount(() => (
        <DatePicker value={controlled ? v() : undefined} defaultValue={d} min={new Date(2024, 4, 10)} max={new Date(2024, 4, 20)} weekStart={1} locale="en-US" onChange={onChange} />
      ));
      await user.click(trigger(container));
      await settle();
      const content = document.body.querySelector<HTMLElement>(".ds-datepicker__content")!;
      expect(getComputedStyle(content).pointerEvents).not.toBe("none");
      expect(content.querySelector('[role="columnheader"]')!.getAttribute("aria-label")).toBe("Monday");
      expect([9, 10, 20, 21].map((n) => day(n).disabled)).toEqual([true, false, false, true]);
      await user.click(day(20));
      await settle();
      expect(onChange.mock.calls.map(([x]) => (x as Date).getTime())).toEqual([new Date(2024, 4, 20).getTime()]);
      expect(text(container)).toBe(shown);
      expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
      expect(content.isConnected).toBe(true);
      expect(content.hasAttribute("data-closed")).toBe(true);
      expect(getComputedStyle(content).pointerEvents).toBe("none");
      if (!controlled) return;
      setV(new Date(2024, 4, 1));
      await settle();
      expect(text(container)).toBe("May 1, 2024");
      setV(null);
      await settle();
      expect(text(container)).toBe("Pick a date");
    },
  );

  // Like Popover, Modal and Drawer: a calendar fading out has given focus back to the trigger, so a press on it must go
  // to what is under it. A press that landed moved the grid to another month under the focused day button and dropped
  // focus when that button became a disabled day (Bombadil: components/date-picker).
  it("picking a day of another month gives focus back to the trigger, not to the closing calendar", async () => {
    useStyles("packages/core/src/components/DatePicker.css");
    const { container, user } = mount(() => <DatePicker defaultValue={new Date(2027, 0, 17)} min={new Date(2026, 11, 5)} weekStart={1} locale="en-US" />);
    await user.click(trigger(container));
    await settle();
    await user.click(document.body.querySelector<HTMLElement>('[aria-label="Monday, December 28, 2026"]')!);
    await settle(); await new Promise((r) => setTimeout(r)); await settle();
    expect(text(container)).toBe("December 28, 2026");
    expect(document.activeElement).toBe(trigger(container));
  });

  it.each([false, true])("native %s: disabled disables the control and hides the clear button; a click opens nothing", async (native) => {
    const { container, user } = mount(() => <DatePicker native={native} disabled clearable defaultValue={d} />);
    expect(control(container, native).disabled).toBe(true);
    expect(container.querySelector(".ds-datepicker__clear")).toBeNull();
    await user.click(control(container, native));
    await settle();
    expect(document.body.querySelector(".ds-calendar")).toBeNull();
  });

  it.each([
    { native: false, withOnChange: true },
    { native: false, withOnChange: false },
    { native: true, withOnChange: true },
    { native: true, withOnChange: false },
  ])(
    "native $native, onChange $withOnChange: name posts YYYY-MM-DD from one field; Clear date empties it, focuses the field and goes away",
    async ({ native, withOnChange }) => {
      const onChange = vi.fn();
      const { container, user } = mount(() => (
        <form><DatePicker native={native} name="due" defaultValue={d} clearable locale="en-US" onChange={withOnChange ? onChange : undefined} /></form>
      ));
      const form = container.querySelector("form")!;
      const field = control(container, native);
      expect([...new FormData(form).entries()]).toEqual([["due", "2024-05-15"]]);
      expect(container.querySelectorAll('[name="due"]')).toHaveLength(1);
      expect(container.querySelector('[name="due"]')).toBe(native ? field : container.querySelector('input[type="hidden"]'));
      const clear = container.querySelector<HTMLButtonElement>(".ds-datepicker__clear")!;
      expect(clear.getAttribute("aria-label")).toBe("Clear date");
      expect(clear.type).toBe("button");
      await user.click(clear);
      await settle();
      if (withOnChange) expect(onChange.mock.calls).toEqual([[null]]);
      expect([...new FormData(form).entries()]).toEqual([["due", ""]]);
      expect(text(container)).toBe("Pick a date");
      expect(container.querySelector(".ds-datepicker__clear")).toBeNull();
      expect(document.activeElement).toBe(field);
    },
  );

  it.each([
    { native: false, root: "ds-datepicker x", attrs: ["aria-describedby", "aria-expanded", "aria-haspopup", "aria-label", "aria-labelledby", "class", "data-a", "data-closed", "id", "style", "type"] },
    { native: true, root: "ds-datepicker ds-datepicker--native x", attrs: ["aria-describedby", "aria-label", "class", "data-a", "id", "max", "min", "name", "style", "type"] },
  ])("native $native: class goes on the root; id and other attributes on the control (onClick only on the trigger); none of its own props leak", ({ native, root, attrs }) => {
    const onClick = vi.fn();
    const { container } = mount(() => (
      <DatePicker
        native={native} class="x" id="due" aria-label="Due" aria-describedby="hint" data-a="1" style={{ margin: "1px" }} onClick={onClick}
        placeholder="p" clearable defaultValue={d} min={new Date(2024, 0, 1)} max={new Date(2024, 11, 31)} locale="en-US" weekStart={1}
        formatOptions={{ dateStyle: "short" }} name="due" onChange={() => {}}
      />
    ));
    expect(container.querySelector(".ds-datepicker")!.className).toBe(root);
    const el = control(container, native);
    expect([el.id, el.getAttribute("aria-label"), el.getAttribute("aria-describedby"), el.getAttribute("data-a"), el.style.margin]).toEqual(["due", "Due", "hint", "1", "1px"]);
    expect([...el.attributes].map((a) => a.name).sort()).toEqual(attrs);
    el.click();
    expect(onClick).toHaveBeenCalledTimes(native ? 0 : 1);
  });

  it.each([
    { by: "aria-label", ui: () => <DatePicker aria-label="Birthday" defaultValue={d} locale="en-US" />, first: (t: HTMLElement) => t.id },
    { by: "aria-labelledby", ui: () => <><span id="lbl">Start</span><DatePicker aria-labelledby="lbl" defaultValue={d} locale="en-US" /></>, first: () => "lbl" },
    { by: "a <label for> (Field)", ui: () => <Field label="Due">{(p) => <DatePicker {...p} defaultValue={d} locale="en-US" />}</Field>, first: (t: HTMLElement) => t.id },
    // Unlabelled: the content is already the name, so no aria-labelledby (it would repeat the text).
    { by: "nothing", ui: () => <DatePicker defaultValue={d} locale="en-US" />, first: undefined },
  ])("labelled by $by: the trigger's accessible name keeps the selected date", async ({ ui, first }) => {
    const { container } = mount(ui);
    await settle();
    const t = trigger(container);
    const dateText = container.querySelector(".ds-datepicker__text")!;
    expect(dateText.textContent).toBe("May 15, 2024");
    expect(t.id).not.toBe("");
    expect(dateText.id).not.toBe("");
    expect(t.getAttribute("aria-labelledby")).toBe(first ? `${first(t)} ${dateText.id}` : null);
    const label = container.querySelector("label");
    if (label) expect(label.htmlFor).toBe(t.id);
  });

  it.each([false, true])(
    "degenerate bounds native $native: invalid min/max read as unset and a max before min is dropped, keeping min",
    async (native) => {
      const { container, user } = mount(() => (
        <DatePicker native={native} defaultValue={d} min={new Date(2024, 4, 10)} max={new Date(2024, 4, 5)} locale="en-US" />
      ));
      if (native) {
        expect([input(container).min, input(container).max]).toEqual(["2024-05-10", ""]);
        return;
      }
      await user.click(trigger(container)); await settle();
      expect([9, 10, 15].map((n) => day(n).disabled)).toEqual([true, false, false]);
      await user.click(trigger(container)); await settle(); // close it, or day() would still read its grid
      // An invalid bound must not disable (or, in the native input, string-compare away) every day.
      const bad = mount(() => <DatePicker native={native} defaultValue={d} min={new Date(Number.NaN)} max={new Date(Number.NaN)} locale="en-US" />);
      if (native) expect([input(bad.container).min, input(bad.container).max]).toEqual(["", ""]);
      else {
        await user.click(trigger(bad.container)); await settle();
        expect([9, 15].map((n) => day(n).disabled)).toEqual([false, false]);
      }
    },
  );

  it("ISO date helpers round-trip local dates and reject bad input", () => {
    expect(toISODate(d)).toBe("2024-05-15");
    expect(toISODate(null)).toBe("");
    expect(fromISODate("2024-05-15")!.getTime()).toBe(d.getTime());
    expect(fromISODate("0099-01-02")!.getFullYear()).toBe(99);
    expect(toISODate(fromISODate("0099-01-02"))).toBe("0099-01-02");
    expect(fromISODate("2024-02-30")).toBeNull();
    expect(fromISODate("")).toBeNull();
    expect(fromISODate("15/05/2024")).toBeNull();
  });
});

describe("DatePicker native", () => {
  const change = async (el: HTMLInputElement, v: string) => { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); await settle(); };

  it("an <input type=date> under an aria-hidden face: OS picker choices call onChange; out-of-range and unchanged dates are ignored; a controlled value is kept", async () => {
    const onChange = vi.fn();
    const { container } = mount(() => <DatePicker native defaultValue={d} min={new Date(2024, 4, 10)} max={new Date(2024, 11, 31)} locale="en-US" onChange={onChange} />);
    const el = input(container);
    expect([el.type, el.value, el.min, el.max]).toEqual(["date", "2024-05-15", "2024-05-10", "2024-12-31"]);
    expect(trigger(container)).toBeNull();
    const face = container.querySelector(".ds-datepicker__face")!;
    expect(face.getAttribute("aria-hidden")).toBe("true");
    expect(face.contains(container.querySelector(".ds-datepicker__text"))).toBe(true);
    for (const v of ["2024-05-09", "2025-01-01", "2024-05-15"]) await change(el, v);
    expect(onChange).not.toHaveBeenCalled();
    expect(el.value).toBe("2024-05-15");
    await change(el, "2024-05-10");
    expect(text(container)).toBe("May 10, 2024");
    await change(el, "2024-12-31");
    expect(text(container)).toBe("December 31, 2024");
    await change(el, "");
    expect(text(container)).toBe("Pick a date");
    expect(face.hasAttribute("data-placeholder")).toBe(true);
    expect(onChange.mock.calls.map(([x]) => x && (x as Date).getTime())).toEqual([new Date(2024, 4, 10).getTime(), new Date(2024, 11, 31).getTime(), null]);

    const onControlled = vi.fn();
    const b = mount(() => <DatePicker native value={d} onChange={onControlled} />);
    await change(input(b.container), "2024-05-20");
    expect(onControlled.mock.calls.map(([x]) => (x as Date).getTime())).toEqual([new Date(2024, 4, 20).getTime()]);
    expect(input(b.container).value).toBe("2024-05-15");
  });
  it("a click anywhere on the field opens the OS picker where showPicker exists and is allowed", () => {
    const { container } = mount(() => <DatePicker native />);
    const el = input(container) as HTMLInputElement & { showPicker?: () => void };
    if (!("showPicker" in el)) expect(() => el.click()).not.toThrow();
    const showPicker = vi.fn();
    el.showPicker = showPicker;
    el.click();
    expect(showPicker).toHaveBeenCalledTimes(1);
    el.showPicker = () => { throw new Error("NotAllowedError"); };
    expect(() => el.click()).not.toThrow();
  });
  it('"auto" follows the pointer media query; false always uses the popover', async () => {
    const listeners: (() => void)[] = [];
    const mq = { matches: true, addEventListener: (_: string, f: () => void) => { listeners.push(f); }, removeEventListener: vi.fn() };
    vi.stubGlobal("matchMedia", vi.fn(() => mq));
    try {
      const a = mount(() => <DatePicker />);
      expect(input(a.container)).not.toBeNull();
      const b = mount(() => <DatePicker native={false} />);
      expect(input(b.container)).toBeNull();
      mq.matches = false;
      listeners.forEach((f) => f());
      await settle();
      expect(input(a.container)).toBeNull();
      expect(trigger(a.container)).not.toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
