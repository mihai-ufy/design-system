import { describe, it, expect, vi } from "vitest";
import { flush } from "solid-js";
import { mount } from "./helpers";
import { InputOtp } from "../src/components/InputOtp";

const slots = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input.ds-input-otp__slot"));
const paste = (el: HTMLElement, text: string) => {
  const e = new Event("paste", { bubbles: true, cancelable: true }) as any;
  e.clipboardData = { getData: () => text };
  el.dispatchEvent(e);
};

describe("InputOtp", () => {
  it("renders length slots in a labelled group with one-time-code autocomplete", () => {
    const { container } = mount(() => <InputOtp length={4} label="Code" />);
    expect(slots(container).length).toBe(4);
    expect(container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Code");
    expect(slots(container)[0].getAttribute("autocomplete")).toBe("one-time-code");
    expect(slots(container)[1].getAttribute("aria-label")).toBe("Digit 2 of 4");
  });
  it("defaults to 6 slots", () => {
    expect(slots(mount(() => <InputOtp />).container).length).toBe(6);
  });
  it("typing fills and auto-advances", async () => {
    const { container, user } = mount(() => <InputOtp length={4} />);
    await user.click(slots(container)[0]);
    await user.keyboard("12");
    expect(slots(container)[0].value).toBe("1");
    expect(slots(container)[1].value).toBe("2");
    expect(document.activeElement).toBe(slots(container)[2]);
  });
  it("rejects non-digits by default; text type accepts them", async () => {
    const a = mount(() => <InputOtp length={3} />);
    await a.user.click(slots(a.container)[0]);
    await a.user.keyboard("a1");
    expect(slots(a.container).map((s) => s.value).join("")).toBe("1");
    const b = mount(() => <InputOtp length={3} type="text" />);
    await b.user.click(slots(b.container)[0]);
    await b.user.keyboard("a1");
    expect(slots(b.container).map((s) => s.value).join("")).toBe("a1");
  });
  it("backspace clears current, then moves back", async () => {
    const { container, user } = mount(() => <InputOtp length={4} defaultValue="12" />);
    await user.click(slots(container)[2]);
    await user.keyboard("{Backspace}");
    expect(document.activeElement).toBe(slots(container)[1]);
    expect(slots(container)[1].value).toBe("");
    await user.keyboard("{Backspace}");
    expect(slots(container)[0].value).toBe("");
    expect(document.activeElement).toBe(slots(container)[0]);
  });
  it("arrow keys move focus", async () => {
    const { container, user } = mount(() => <InputOtp length={3} />);
    await user.click(slots(container)[1]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(slots(container)[0]);
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(slots(container)[2]);
  });
  it("paste distributes digits and fires onComplete", () => {
    const onComplete = vi.fn(), onChange = vi.fn();
    const { container } = mount(() => <InputOtp length={4} onComplete={onComplete} onChange={onChange} />);
    paste(slots(container)[0], " 12-34 ");
    flush();
    expect(slots(container).map((s) => s.value).join("")).toBe("1234");
    expect(onChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
  it("onComplete fires when last digit typed", async () => {
    const onComplete = vi.fn();
    const { container, user } = mount(() => <InputOtp length={3} onComplete={onComplete} />);
    await user.click(slots(container)[0]);
    await user.keyboard("123");
    expect(onComplete).toHaveBeenCalledWith("123");
  });
  it("controlled value renders and does not change until prop does", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <InputOtp length={3} value="12" onChange={onChange} />);
    expect(slots(container).map((s) => s.value).join("")).toBe("12");
    await user.click(slots(container)[2]);
    await user.keyboard("3");
    expect(onChange).toHaveBeenCalledWith("123");
  });
  it("disabled and invalid", () => {
    const { container } = mount(() => <InputOtp length={2} disabled invalid />);
    expect(slots(container).every((s) => s.disabled && s.getAttribute("aria-invalid") === "true")).toBe(true);
    expect(container.querySelector(".ds-input-otp--invalid")).not.toBeNull();
  });
  it("name renders a hidden input with the value", () => {
    const { container } = mount(() => <InputOtp length={3} name="otp" defaultValue="42" />);
    const h = container.querySelector<HTMLInputElement>("input[type=hidden]")!;
    expect(h.name).toBe("otp");
    expect(h.value).toBe("42");
  });
  it("merges class and attrs without leaking props", () => {
    const { container } = mount(() => <InputOtp class="x" data-a="1" length={2} />);
    const r = container.querySelector(".ds-input-otp")!;
    expect(r.classList.contains("x")).toBe(true);
    expect(r.getAttribute("data-a")).toBe("1");
    expect(r.hasAttribute("length")).toBe(false);
  });
});
