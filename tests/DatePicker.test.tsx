import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { DatePicker } from "../src/components/DatePicker";
import { DirectionProvider } from "../src/components/Direction";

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
});
