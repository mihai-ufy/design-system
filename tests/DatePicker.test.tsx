import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { DatePicker, fromISODate, toISODate } from "../src/components/DatePicker";
import { DirectionProvider } from "../src/components/Direction";
import { Field } from "../src/components/Field";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-datepicker__trigger")!;
const day = (n: number) => document.body.querySelectorAll<HTMLElement>(".ds-calendar__day:not([data-outside])")[n - 1];
const d = new Date(2024, 4, 15);

describe("DatePicker", () => {
  it("shows placeholder, default and custom", () => {
    const a = mount(() => <DatePicker />);
    expect(trigger(a.container).textContent).toContain("Pick a date");
    expect(trigger(a.container).hasAttribute("data-placeholder")).toBe(true);
    const b = mount(() => <DatePicker placeholder="Choose" />);
    expect(trigger(b.container).textContent).toContain("Choose");
  });
  it("formats defaultValue and honours locale/formatOptions", () => {
    const { container } = mount(() => <DatePicker defaultValue={d} locale="en-US" />);
    expect(trigger(container).textContent).toContain("May 15, 2024");
    expect(trigger(container).hasAttribute("data-placeholder")).toBe(false);
    const b = mount(() => <DatePicker defaultValue={d} locale="en-US" formatOptions={{ year: "numeric", month: "2-digit", day: "2-digit" }} />);
    expect(trigger(b.container).textContent).toContain("05/15/2024");
  });
  it("trigger has ARIA popup state and toggles open", async () => {
    const { container, user } = mount(() => <DatePicker />);
    expect(trigger(container).getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger(container));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(document.body.querySelector(".ds-calendar")).not.toBeNull();
    expect(document.body.querySelector(".ds-datepicker__content")!.getAttribute("aria-label")).toBe("Choose date");
  });
  it("selecting a date updates text, calls onChange and closes", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <DatePicker defaultValue={d} locale="en-US" onChange={onChange} />);
    await user.click(trigger(container));
    await settle();
    await user.click(day(20));
    await settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(20);
    expect(trigger(container).textContent).toContain("May 20, 2024");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("controlled value wins until the parent updates", async () => {
    const [v, setV] = createSignal<Date | null>(d);
    const { container, user } = mount(() => <DatePicker value={v()} locale="en-US" onChange={() => {}} />);
    await user.click(trigger(container));
    await settle();
    await user.click(day(20));
    await settle();
    expect(trigger(container).textContent).toContain("May 15, 2024");
    setV(new Date(2024, 4, 1));
    await settle();
    expect(trigger(container).textContent).toContain("May 1, 2024");
    setV(null);
    await settle();
    expect(trigger(container).textContent).toContain("Pick a date");
  });
  it("disabled prevents opening", async () => {
    const { container, user } = mount(() => <DatePicker disabled clearable defaultValue={d} />);
    expect(trigger(container).disabled).toBe(true);
    await user.click(trigger(container));
    await settle();
    expect(document.body.querySelector(".ds-calendar")).toBeNull();
    expect(container.querySelector(".ds-datepicker__clear")).toBeNull();
  });
  it("clearable button clears the value", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <DatePicker clearable defaultValue={d} onChange={onChange} />);
    await user.click(container.querySelector(".ds-datepicker__clear")!);
    await settle();
    expect(onChange).toHaveBeenCalledWith(null);
    expect(trigger(container).textContent).toContain("Pick a date");
    expect(container.querySelector(".ds-datepicker__clear")).toBeNull();
  });
  it("keyboard: Enter opens, Escape closes", async () => {
    const { container, user } = mount(() => <DatePicker />);
    trigger(container).focus();
    await user.keyboard("{Enter}");
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("min/max disable days", async () => {
    const { container, user } = mount(() => <DatePicker defaultValue={d} min={new Date(2024, 4, 10)} />);
    await user.click(trigger(container));
    await settle();
    expect((day(5) as HTMLButtonElement).disabled || day(5).getAttribute("aria-disabled") === "true").toBe(true);
  });
  it("merges class, passes attributes, does not leak props", () => {
    const { container } = mount(() => <DatePicker class="x" aria-label="Birthday" data-a="1" placeholder="p" clearable />);
    const root = container.querySelector(".ds-datepicker")!;
    expect(root.classList.contains("x")).toBe(true);
    expect(trigger(container).getAttribute("aria-label")).toBe("Birthday");
    expect(trigger(container).getAttribute("data-a")).toBe("1");
    expect(trigger(container).hasAttribute("placeholder")).toBe(false);
    expect(trigger(container).hasAttribute("clearable")).toBe(false);
  });
  it("RTL: the portalled calendar popover is rtl", async () => {
    const { container, user } = mount(() => <DirectionProvider direction="rtl"><DatePicker /></DirectionProvider>);
    await user.click(trigger(container));
    await settle();
    expect(document.body.querySelector(".ds-datepicker__content")!.getAttribute("dir")).toBe("rtl");
  });

  it("labelled trigger keeps the selected date in its accessible name", () => {
    const a = mount(() => <DatePicker aria-label="Birthday" defaultValue={d} locale="en-US" />);
    const t = trigger(a.container);
    const ids = t.getAttribute("aria-labelledby")!.split(" ");
    expect(ids).toEqual([t.id, a.container.querySelector(".ds-datepicker__text")!.id]);
    expect(document.getElementById(ids[1])!.textContent).toBe("May 15, 2024");
    const b = mount(() => <><span id="lbl">Start</span><DatePicker aria-labelledby="lbl" /></>);
    expect(trigger(b.container).getAttribute("aria-labelledby")).toBe(`lbl ${b.container.querySelector(".ds-datepicker__text")!.id}`);
    // Unlabelled: the content is already the name, so no aria-labelledby (it would repeat the text).
    const c = mount(() => <DatePicker />);
    expect(trigger(c.container).hasAttribute("aria-labelledby")).toBe(false);
  });
  it("a <label for> (Field) also gets the date appended", async () => {
    const { container } = mount(() => <Field label="Due">{(p) => <DatePicker {...p} />}</Field>);
    await settle();
    const t = trigger(container);
    expect(t.id).toBe(container.querySelector("label")!.getAttribute("for"));
    expect(t.getAttribute("aria-labelledby")).toBe(`${t.id} ${container.querySelector(".ds-datepicker__text")!.id}`);
  });
  it("opening focuses the selected day", async () => {
    const { container, user } = mount(() => <DatePicker defaultValue={d} />);
    await user.click(trigger(container));
    await vi.waitFor(() => expect(document.activeElement!.classList.contains("ds-calendar__day")).toBe(true));
    expect(document.activeElement!.textContent).toBe("15");
  });
  it("clearing moves focus back to the trigger", async () => {
    const { container, user } = mount(() => <DatePicker clearable defaultValue={d} />);
    await user.click(container.querySelector(".ds-datepicker__clear")!);
    await settle();
    expect(document.activeElement).toBe(trigger(container));
  });
  it("name submits the date as YYYY-MM-DD", async () => {
    const { container } = mount(() => <form><DatePicker name="due" defaultValue={d} clearable /></form>);
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("due")).toBe("2024-05-15");
    expect(trigger(container).hasAttribute("name")).toBe(false);
    (container.querySelector(".ds-datepicker__clear") as HTMLButtonElement).click();
    await settle();
    expect(new FormData(form).get("due")).toBe("");
  });
  it("ISO date helpers round-trip local dates and reject bad input", () => {
    expect(toISODate(d)).toBe("2024-05-15");
    expect(toISODate(null)).toBe("");
    expect(fromISODate("2024-05-15")!.getTime()).toBe(d.getTime());
    expect(fromISODate("0099-01-02")!.getFullYear()).toBe(99);
    expect(fromISODate("2024-02-30")).toBeNull();
    expect(fromISODate("")).toBeNull();
    expect(fromISODate("15/05/2024")).toBeNull();
  });
  // Like Popover, Modal and Drawer: a calendar fading out has given focus back to the trigger, so a press on it must go
  // to what is under it. A press that landed moved the grid to another month under the focused day button and dropped
  // focus when that button became a disabled day (Bombadil: components/date-picker).
  it("picking a day of another month gives focus back to the trigger, not to the closing calendar", async () => {
    useStyles("src/components/DatePicker.css");
    const { container, user } = mount(() => <DatePicker defaultValue={new Date(2027, 0, 17)} min={new Date(2026, 11, 5)} weekStart={1} locale="en-US" />);
    await user.click(trigger(container));
    await settle();
    await user.click(document.body.querySelector<HTMLElement>('[aria-label="Monday, December 28, 2026"]')!);
    await settle(); await new Promise((r) => setTimeout(r)); await settle();
    expect(trigger(container).textContent).toContain("December 28, 2026");
    expect(document.activeElement).toBe(trigger(container));
  });
  it("a calendar animating out takes no presses", async () => {
    useStyles("src/components/DatePicker.css");
    const { container, user } = mount(() => <DatePicker defaultValue={d} locale="en-US" />);
    await user.click(trigger(container));
    await settle();
    const content = document.body.querySelector<HTMLElement>(".ds-datepicker__content")!;
    expect(getComputedStyle(content).pointerEvents).not.toBe("none");
    await user.click(day(20));
    await settle();
    expect(content.isConnected).toBe(true);
    expect(content.hasAttribute("data-closed")).toBe(true);
    expect(getComputedStyle(content).pointerEvents).toBe("none");
  });
});

describe("DatePicker native", () => {
  const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input.ds-datepicker__native")!;
  const change = async (el: HTMLInputElement, v: string) => { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); await settle(); };

  it("native renders an <input type=date> over the styled face", () => {
    const { container } = mount(() => <DatePicker native defaultValue={d} min={new Date(2024, 0, 1)} max={new Date(2024, 11, 31)} locale="en-US" aria-label="Due" name="due" />);
    const el = input(container);
    expect(el.type).toBe("date");
    expect(el.value).toBe("2024-05-15");
    expect(el.min).toBe("2024-01-01");
    expect(el.max).toBe("2024-12-31");
    expect(el.name).toBe("due");
    expect(el.getAttribute("aria-label")).toBe("Due");
    expect(trigger(container)).toBeNull();
    expect(container.querySelector('input[type="hidden"]')).toBeNull();
    const face = container.querySelector(".ds-datepicker__face")!;
    expect(face.getAttribute("aria-hidden")).toBe("true");
    expect(face.textContent).toContain("May 15, 2024");
    expect(container.querySelector(".ds-datepicker")!.classList.contains("ds-datepicker--native")).toBe(true);
  });
  it("native: picking and clearing in the OS picker calls onChange", async () => {
    const onChange = vi.fn();
    const { container } = mount(() => <DatePicker native locale="en-US" onChange={onChange} />);
    expect(container.querySelector(".ds-datepicker__face")!.hasAttribute("data-placeholder")).toBe(true);
    await change(input(container), "2024-05-20");
    expect((onChange.mock.calls[0][0] as Date).getTime()).toBe(new Date(2024, 4, 20).getTime());
    expect(container.querySelector(".ds-datepicker__face")!.textContent).toContain("May 20, 2024");
    await change(input(container), "");
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(container.querySelector(".ds-datepicker__face")!.textContent).toContain("Pick a date");
  });
  it("native: rejects out-of-range dates and respects a controlled value", async () => {
    const onChange = vi.fn();
    const a = mount(() => <DatePicker native defaultValue={d} min={new Date(2024, 4, 10)} onChange={onChange} />);
    await change(input(a.container), "2024-05-01");
    expect(onChange).not.toHaveBeenCalled();
    expect(input(a.container).value).toBe("2024-05-15");
    const b = mount(() => <DatePicker native value={d} onChange={onChange} />);
    await change(input(b.container), "2024-05-20");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input(b.container).value).toBe("2024-05-15");
  });
  it("native: disabled, clear focuses the input", async () => {
    const a = mount(() => <DatePicker native disabled />);
    expect(input(a.container).disabled).toBe(true);
    const { container, user } = mount(() => <DatePicker native clearable defaultValue={d} />);
    await user.click(container.querySelector(".ds-datepicker__clear")!);
    await settle();
    expect(document.activeElement).toBe(input(container));
    expect(input(container).value).toBe("");
  });
  it("native: clicking opens the picker where supported", async () => {
    const { container } = mount(() => <DatePicker native />);
    const showPicker = vi.fn();
    (input(container) as HTMLInputElement & { showPicker: () => void }).showPicker = showPicker;
    input(container).click();
    expect(showPicker).toHaveBeenCalledTimes(1);
    (input(container) as HTMLInputElement & { showPicker: () => void }).showPicker = () => { throw new Error("NotAllowedError"); };
    expect(() => input(container).click()).not.toThrow();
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
