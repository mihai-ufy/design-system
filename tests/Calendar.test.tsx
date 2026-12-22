import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Calendar } from "../packages/core/src/components/Calendar";

const cell = (c: HTMLElement, n: number, outside = false) =>
  Array.from(c.querySelectorAll<HTMLButtonElement>("[role=gridcell]")).find((b) => b.textContent === String(n) && (b.hasAttribute("data-outside") === outside))!;
const title = (c: HTMLElement) => c.querySelector(".ds-calendar__title")!.textContent;
const sel = (c: HTMLElement) => Array.from(c.querySelectorAll("[aria-selected=true]"));

describe("Calendar", () => {
  const jun = new Date(2024, 5, 15); // Saturday

  it("renders grid semantics, 42 cells and weekday headers", () => {
    const { container } = mount(() => <Calendar defaultValue={jun} locale="en-US" />);
    const g = container.querySelector("[role=grid]")!;
    expect(g.getAttribute("aria-label")).toBe("Calendar");
    expect(container.querySelectorAll("[role=gridcell]").length).toBe(42);
    expect(container.querySelectorAll("[role=row]").length).toBe(7);
    const heads = Array.from(container.querySelectorAll("[role=columnheader]"));
    expect(heads.map((h) => h.getAttribute("aria-label"))).toEqual(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
    expect(heads.map((h) => h.textContent)).toEqual(["S", "M", "T", "W", "T", "F", "S"]);
    expect(title(container)).toBe("June 2024");
    expect(container.querySelector(".ds-calendar__title")!.getAttribute("aria-live")).toBe("polite");
    expect(container.firstElementChild!.classList.contains("ds-calendar")).toBe(true);
  });
  it("starts the week on Monday with weekStart=1", () => {
    const { container } = mount(() => <Calendar defaultValue={jun} locale="en-US" weekStart={1} />);
    const heads = Array.from(container.querySelectorAll("[role=columnheader]")).map((h) => h.getAttribute("aria-label"));
    expect(heads[0]).toBe("Monday");
    expect(heads[6]).toBe("Sunday");
    // June 1 2024 is Saturday -> 5th cell in a Monday-first grid
    const cells = Array.from(container.querySelectorAll("[role=gridcell]"));
    expect(cells[5].textContent).toBe("1");
    expect(cells[5].hasAttribute("data-outside")).toBe(false);
    expect(cells[4].hasAttribute("data-outside")).toBe(true);
  });
  it("lays out Sunday-first by default and flags outside days", () => {
    const { container } = mount(() => <Calendar defaultValue={jun} locale="en-US" />);
    const cells = Array.from(container.querySelectorAll("[role=gridcell]"));
    expect(cells[6].textContent).toBe("1"); // Saturday
    expect(cells[5].hasAttribute("data-outside")).toBe(true);
    expect(cells.filter((c) => !c.hasAttribute("data-outside")).length).toBe(30);
  });
  it("marks the selected day and a single tab stop", () => {
    const { container } = mount(() => <Calendar defaultValue={jun} locale="en-US" />);
    expect(sel(container).length).toBe(1);
    expect(sel(container)[0].textContent).toBe("15");
    const stops = container.querySelectorAll("[role=gridcell][tabindex='0']");
    expect(stops.length).toBe(1);
    expect(stops[0].textContent).toBe("15");
    expect(cell(container, 15).getAttribute("aria-label")).toContain("June 15, 2024");
  });
  it("marks today with aria-current=date", () => {
    const { container } = mount(() => <Calendar locale="en-US" />);
    const cur = container.querySelectorAll("[aria-current=date]");
    expect(cur.length).toBe(1);
    expect(cur[0].textContent).toBe(String(new Date().getDate()));
  });
  it("selects on click (uncontrolled) and fires onChange", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Calendar defaultValue={jun} locale="en-US" onChange={fn} />);
    await user.click(cell(container, 20)); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    const d = fn.mock.calls[0][0] as Date;
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2024, 5, 20]);
    expect(sel(container).map((e) => e.textContent)).toEqual(["20"]);
  });
  it("is controlled when value is passed", async () => {
    const fn = vi.fn();
    const [v, setV] = createSignal<Date | null>(jun);
    const { container, user, settle } = mount(() => <Calendar value={v()} locale="en-US" onChange={fn} />);
    await user.click(cell(container, 3)); await settle();
    expect(fn).toHaveBeenCalled();
    expect(sel(container)[0].textContent).toBe("15");
    setV(new Date(2024, 5, 3)); await settle();
    expect(sel(container)[0].textContent).toBe("3");
  });
  it("treats value=null as controlled with nothing selected", async () => {
    const { container, user, settle } = mount(() => <Calendar value={null} locale="en-US" />);
    await user.click(cell(container, 10)); await settle();
    expect(sel(container).length).toBe(0);
  });
  it("navigates months with the nav buttons, including year rollover", async () => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={new Date(2024, 11, 31)} locale="en-US" />);
    expect(title(container)).toBe("December 2024");
    await user.click(container.querySelector("[aria-label='Next month']")!); await settle();
    expect(title(container)).toBe("January 2025");
    await user.click(container.querySelector("[aria-label='Previous month']")!);
    await user.click(container.querySelector("[aria-label='Previous month']")!); await settle();
    expect(title(container)).toBe("November 2024");
    expect(container.querySelectorAll("button[aria-label$=month]")[0].getAttribute("type")).toBe("button");
  });
  it("clicking an outside day selects it and moves to its month", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Calendar defaultValue={jun} locale="en-US" onChange={fn} />);
    await user.click(cell(container, 30, true)); await settle();
    expect(title(container)).toBe("May 2024");
    expect((fn.mock.calls[0][0] as Date).getMonth()).toBe(4);
  });
  it("respects min and max by disabling days and blocking selection", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <Calendar defaultValue={jun} locale="en-US" min={new Date(2024, 5, 10)} max={new Date(2024, 5, 20)} onChange={fn} />
    ));
    expect(cell(container, 9).disabled).toBe(true);
    expect(cell(container, 10).disabled).toBe(false);
    expect(cell(container, 20).disabled).toBe(false);
    expect(cell(container, 21).disabled).toBe(true);
    await user.click(cell(container, 9)); await user.click(cell(container, 21));
    expect(fn).not.toHaveBeenCalled();
    await user.click(cell(container, 12));
    expect(fn).toHaveBeenCalledTimes(1);
  });
  async function key(user: any, container: HTMLElement, k: string, settle: () => Promise<void>) {
    (container.querySelector("[role=gridcell][tabindex='0']") as HTMLElement).focus();
    await user.keyboard(k); await settle();
  }
  it.each([
    ["{ArrowRight}", "13"], ["{ArrowLeft}", "11"], ["{ArrowDown}", "19"], ["{ArrowUp}", "5"],
    ["{Home}", "9"], ["{End}", "15"],
  ])("keyboard %s moves focus to day %s", async (k, expected) => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={new Date(2024, 5, 12)} locale="en-US" />);
    // Wed Jun 12; start 12 -> Home = Sun 9, End = Sat 15
    await key(user, container, k, settle);
    const stop = container.querySelector("[role=gridcell][tabindex='0']")!;
    expect(stop.textContent).toBe(expected);
    expect(document.activeElement).toBe(stop);
  });
  it("RTL: ArrowLeft moves to the next day, ArrowRight to the previous", async () => {
    const { container, user, settle } = mount(() => (
      <div dir="rtl" style={{ direction: "rtl" }}><Calendar defaultValue={new Date(2024, 5, 12)} locale="en-US" /></div>
    ));
    await key(user, container, "{ArrowLeft}", settle);
    expect(container.querySelector("[role=gridcell][tabindex='0']")!.textContent).toBe("13");
    await key(user, container, "{ArrowRight}{ArrowRight}", settle);
    expect(container.querySelector("[role=gridcell][tabindex='0']")!.textContent).toBe("11");
  });
  it("PageUp/PageDown change month, arrow keys cross month boundary", async () => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={new Date(2024, 5, 30)} locale="en-US" />);
    await key(user, container, "{ArrowRight}", settle);
    expect(title(container)).toBe("July 2024");
    await key(user, container, "{PageUp}", settle);
    expect(title(container)).toBe("June 2024");
    await key(user, container, "{PageDown}", settle);
    expect(title(container)).toBe("July 2024");
  });
  it("Home/End respect weekStart=1", async () => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={new Date(2024, 5, 12)} locale="en-US" weekStart={1} />);
    await key(user, container, "{Home}", settle);
    expect(container.querySelector("[role=gridcell][tabindex='0']")!.textContent).toBe("10");
    await key(user, container, "{End}", settle);
    expect(container.querySelector("[role=gridcell][tabindex='0']")!.textContent).toBe("16");
  });
  it.each([
    // PageUp/PageDown keep the day within the target month instead of rolling into the next one (Jan 31 -> Feb 29, not Mar 2).
    { start: new Date(2024, 0, 31), press: "{PageDown}", day: "29", title: "February 2024" },
    { start: new Date(2024, 2, 31), press: "{PageUp}", day: "29", title: "February 2024" },
    { start: new Date(2023, 0, 31), press: "{PageDown}", day: "28", title: "February 2023" },
    // Shift changes the year, on the same day (APG), not the month.
    { start: new Date(2024, 0, 31), press: "{Shift>}{PageDown}{/Shift}", day: "31", title: "January 2025" },
    { start: new Date(2024, 0, 31), press: "{Shift>}{PageUp}{/Shift}", day: "31", title: "January 2023" },
  ])("month-end %s %s keeps the day in the target month", async ({ start, press, day, title: expected }) => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={start} locale="en-US" />);
    await key(user, container, press, settle);
    expect(container.querySelector("[role=gridcell][tabindex='0']")!.textContent).toBe(day);
    expect(title(container)).toBe(expected);
  });

  it("ignores unrelated keys", async () => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={jun} locale="en-US" />);
    await key(user, container, "a", settle);
    expect(container.querySelector("[role=gridcell][tabindex='0']")!.textContent).toBe("15");
  });
  it("Enter on focused day selects it", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Calendar defaultValue={jun} locale="en-US" onChange={fn} />);
    await key(user, container, "{ArrowRight}{Enter}", settle);
    expect((fn.mock.calls[0][0] as Date).getDate()).toBe(16);
  });
  it("merges class and forwards attributes", () => {
    const { container } = mount(() => <Calendar class="mine" data-x="1" id="cal-1" defaultValue={jun} />);
    const root = container.firstElementChild!;
    expect(root.classList.contains("mine")).toBe(true);
    expect(root.getAttribute("data-x")).toBe("1");
    expect(root.getAttribute("id")).toBe("cal-1");
  });
  it("uses the locale for month title", () => {
    const { container } = mount(() => <Calendar defaultValue={jun} locale="de-DE" />);
    expect(title(container)).toBe("Juni 2024");
  });
  it("keyboard navigation does not move focus onto disabled days", async () => {
    const { container, user, settle } = mount(() => (
      <Calendar defaultValue={new Date(2024, 5, 20)} locale="en-US" max={new Date(2024, 5, 20)} />
    ));
    await key(user, container, "{ArrowRight}", settle);
    const stop = container.querySelector("[role=gridcell][tabindex='0']") as HTMLButtonElement;
    expect(stop.disabled).toBe(false);
    expect(stop.textContent).toBe("20");
    expect(document.activeElement).toBe(stop);
  });
  it("tab stop is an enabled day when the initial month is outside min/max", () => {
    const { container } = mount(() => (
      <Calendar min={new Date(2030, 0, 10)} max={new Date(2030, 0, 20)} locale="en-US" />
    ));
    const stop = container.querySelector("[role=gridcell][tabindex='0']") as HTMLButtonElement;
    expect(stop.disabled).toBe(false);
    expect(title(container)).toBe("January 2030");
  });

  it("keeps the day buttons mounted when a day is clicked, so a focused day stays focused", async () => {
    const { container } = mount(() => <Calendar defaultValue={jun} locale="en-US" />);
    const before = cell(container, 20);
    before.click();
    await settle();
    expect(cell(container, 20)).toBe(before);
    expect(sel(container)).toEqual([before]);
  });

  // The day buttons stay mounted by position. Clicking an outside day moves the grid to its month, so the button that
  // was clicked (and has focus) shows another day; here the first cell becomes November 30, before min, and disabled,
  // which dropped focus to <body> (Bombadil: components/date-picker, "Departure").
  it.each([
    ["moves focus to the clicked outside day", () => <Calendar defaultValue={jun} locale="en-US" />,
      (c: HTMLElement) => cell(c, 30, true), "May 2024", "Thursday, May 30, 2024"],
    ["keeps focus on that day when the grid moves to its month, even when the clicked cell becomes a disabled day", () => (
      <Calendar defaultValue={new Date(2027, 0, 17)} min={new Date(2026, 11, 5)} weekStart={1} locale="en-US" />
    ), (c: HTMLElement) => cell(c, 28, true), "December 2026", "Monday, December 28, 2026"],
  ])("clicking an outside day %s", async (_name, render, pick, expectedTitle, expectedLabel) => {
    const { container, user, settle } = mount(render);
    const from = pick(container);
    expect(from.getAttribute("aria-label")).toBe(expectedLabel);
    await user.click(from); await settle();
    expect(title(container)).toBe(expectedTitle);
    const a = document.activeElement as HTMLButtonElement;
    expect(a.getAttribute("aria-label")).toBe(expectedLabel);
    expect(a.disabled).toBe(false);
    expect(a.tabIndex).toBe(0);
  });

  it("degenerate props sanitize: bad weekStart/locale/value read as Sunday-first, the runtime locale and today; a max before min is dropped", () => {
    const badWeek = mount(() => <Calendar defaultValue={jun} locale="not-a-locale!!" weekStart={2 as 0 | 1} />);
    const heads = Array.from(badWeek.container.querySelectorAll("[role=columnheader]"));
    expect(heads.map((h) => h.getAttribute("aria-label"))).toEqual(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
    expect(title(badWeek.container)).toBe("June 2024");
    expect(Array.from(badWeek.container.querySelectorAll("[role=gridcell]"))[0].getAttribute("aria-label")).toContain("May 26, 2024");

    const today = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const badValue = mount(() => <Calendar defaultValue={new Date(Number.NaN)} locale="en-US" />);
    expect(title(badValue.container)).toBe(today);
    expect((badValue.container.querySelector("[role=gridcell][tabindex='0']") as HTMLButtonElement).disabled).toBe(false);

    // min wins over an earlier max: June 15 is enabled, June 9 is before min.
    const inverted = mount(() => <Calendar defaultValue={jun} locale="en-US" min={new Date(2024, 5, 10)} max={new Date(2024, 5, 5)} />);
    expect(cell(inverted.container, 9).disabled).toBe(true);
    expect(cell(inverted.container, 15).disabled).toBe(false);
    const invalid = mount(() => <Calendar defaultValue={jun} locale="en-US" min={new Date(Number.NaN)} max={new Date(Number.NaN)} />);
    expect(cell(invalid.container, 9).disabled).toBe(false);

    // Degenerate class/id/title/aria-label draw nothing extra (class={123} landed a `123` class, a blank id or
    // aria-label landed an empty attribute); array class entries keep only non-blank strings.
    const badClass = mount(() => <Calendar defaultValue={jun} locale="en-US" class={123 as never} id="   " title="" aria-label="  " />);
    expect(badClass.container.firstElementChild!.getAttribute("class")).toBe("ds-calendar");
    expect(badClass.container.firstElementChild!.hasAttribute("id")).toBe(false);
    expect(badClass.container.firstElementChild!.hasAttribute("title")).toBe(false);
    expect(badClass.container.firstElementChild!.hasAttribute("aria-label")).toBe(false);
    const arrClass = mount(() => <Calendar defaultValue={jun} locale="en-US" class={["mine", 42, ""] as never} />);
    expect(arrClass.container.firstElementChild!.getAttribute("class")).toBe("ds-calendar mine");
  });
  it.each([
    ["previous is disabled when the previous month ends before min", new Date(2024, 5, 15), { min: new Date(2024, 5, 10) }, true, false],
    ["next is disabled when the next month starts after max", new Date(2024, 5, 15), { max: new Date(2024, 5, 20) }, false, true],
    ["both navs stay enabled mid-range", new Date(2024, 5, 15), { min: new Date(2024, 4, 20), max: new Date(2024, 6, 5) }, false, false],
    ["both navs stay enabled with no bounds", new Date(2024, 5, 15), {}, false, false],
  ])("nav %s", (_name, value, bounds, prevDisabled, nextDisabled) => {
    const { container } = mount(() => <Calendar defaultValue={value} locale="en-US" {...bounds} />);
    expect(container.querySelector("[aria-label='Previous month']")!.hasAttribute("disabled")).toBe(prevDisabled);
    expect(container.querySelector("[aria-label='Next month']")!.hasAttribute("disabled")).toBe(nextDisabled);
  });

  it("focus follows a controlled value that moves to another month", async () => {
    const [v, setV] = createSignal<Date | null>(jun);
    const { container, settle } = mount(() => <Calendar value={v()} locale="en-US" />);
    expect(title(container)).toBe("June 2024");
    setV(new Date(2024, 7, 9)); await settle();
    expect(title(container)).toBe("August 2024");
    const stop = container.querySelector("[role=gridcell][tabindex='0']")!;
    expect(stop.textContent).toBe("9");
    expect(sel(container)[0].textContent).toBe("9");
  });

  it("a non-function onChange reads as no handler instead of crashing a pick", async () => {
    const { container, user, settle } = mount(() => <Calendar defaultValue={jun} locale="en-US" onChange={"nope" as never} />);
    await user.click(cell(container, 20)); await settle();
    expect(sel(container).map((e) => e.textContent)).toEqual(["20"]);
  });

  it("fits a narrow host: fluid 7 columns, capped root, 32px navs, shrinkable cells", () => {
    useStyles("packages/core/src/components/Calendar.css");
    const { container } = mount(() => <Calendar defaultValue={jun} locale="en-US" />);
    const root = getComputedStyle(container.querySelector(".ds-calendar")!);
    expect(root.maxWidth).toBe("100%");
    expect(root.minWidth).toBe("0px");
    expect(root.boxSizing).toBe("border-box");
    const row = getComputedStyle(container.querySelector(".ds-calendar__row")!);
    expect(row.gridTemplateColumns).toContain("minmax(0px, 1fr)");
    const day = getComputedStyle(cell(container, 15));
    expect(day.minWidth).toBe("0px");
    expect(day.height).toBe("36px");
    const nav = getComputedStyle(container.querySelector(".ds-calendar__nav")!);
    expect(nav.height).toBe("32px");
    expect(nav.width).toBe("32px");
    // The narrow digit/header scaling keys off the calendar's own width (container queries), not the viewport.
    expect(root.containerType).toBe("inline-size");
    expect(root.containerName).toBe("ds-calendar");
  });
});
