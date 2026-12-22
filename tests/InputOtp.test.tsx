import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { InputOtp } from "../packages/core/src/components/InputOtp";

const slots = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input.ds-input-otp__slot"));
const values = (c: HTMLElement) => slots(c).map((s) => s.value);
const paste = (el: HTMLElement, text: string) => {
  const e = new Event("paste", { bubbles: true, cancelable: true }) as any;
  e.clipboardData = { getData: () => text };
  el.dispatchEvent(e);
};
const input = (el: HTMLInputElement, value: string) => { el.value = value; el.dispatchEvent(new Event("input", { bubbles: true })); };

describe("InputOtp", () => {
  it("renders a labelled group of slots: the defaults, and every prop set without leaking onto the root", () => {
    const plain = mount(() => <InputOtp />).container;
    const group = plain.querySelector("[role=group]")!;
    expect(group.getAttribute("aria-label")).toBe("One-time code");
    expect(group.className.trim()).toBe("ds-input-otp");
    const s = slots(plain);
    expect(s.length).toBe(6);
    expect(s.map((el) => el.getAttribute("autocomplete"))).toEqual(["one-time-code", "off", "off", "off", "off", "off"]);
    expect(s[1].getAttribute("aria-label")).toBe("Digit 2 of 6");
    expect(s.every((el) => el.getAttribute("inputmode") === "numeric" && !el.disabled && !el.hasAttribute("aria-invalid"))).toBe(true);
    expect(plain.querySelector("input[type=hidden]")).toBeNull();

    const full = mount(() => (
      <InputOtp length={2} type="text" label="Code" disabled invalid name="otp" defaultValue="a1" class="x" data-a="1" onChange={() => {}} onComplete={() => {}} />
    )).container;
    const root = full.querySelector(".ds-input-otp")!;
    expect(root.getAttribute("aria-label")).toBe("Code");
    expect(root.classList.contains("ds-input-otp--invalid")).toBe(true);
    expect(root.classList.contains("x")).toBe(true);
    expect(root.getAttribute("data-a")).toBe("1");
    expect([...root.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "data-a", "role"]);
    const t = slots(full);
    expect(t.length).toBe(2);
    expect(t[0].getAttribute("aria-label")).toBe("Character 1 of 2");
    expect(t[0].getAttribute("inputmode")).toBe("text");
    expect(t[0].getAttribute("autocorrect")).toBe("off");
    expect(t[0].getAttribute("autocapitalize")).toBe("off");
    expect(t[0].getAttribute("spellcheck")).toBe("false");
    expect(t.every((el) => el.disabled && el.getAttribute("aria-invalid") === "true")).toBe(true);
    const h = full.querySelector<HTMLInputElement>("input[type=hidden]")!;
    expect(h.name).toBe("otp");
    expect(h.value).toBe("a1");

    // Slots shrink below 40px instead of overflowing a narrow host, and a raw initial value is cleaned and cut to length,
    // so the slots and the hidden input always agree.
    useStyles("packages/core/src/components/InputOtp.css");
    const slotStyle = getComputedStyle(slots(plain)[0]);
    expect([slotStyle.flexShrink, slotStyle.minWidth, slotStyle.height]).toEqual(["1", "0px", "48px"]);
    const over = mount(() => <InputOtp length={4} defaultValue="1a234" name="code" />).container;
    expect(values(over)).toEqual(["1", "2", "3", "4"]);
    expect(over.querySelector<HTMLInputElement>("input[type=hidden]")!.value).toBe("1234");

    // Degenerate props read as the defaults instead of crashing or drawing an unusable group: a 0/negative/NaN/Infinity
    // or non-numeric length used to draw no slots or throw, and a fraction left every slot out of the tab order.
    for (const bad of [0, -3, NaN, Infinity, "4"]) expect(slots(mount(() => <InputOtp length={bad as any} />).container).length).toBe(6);
    const frac = mount(() => <InputOtp length={2.7} defaultValue="123" />).container;
    expect(values(frac)).toEqual(["1", "2"]);
    expect(slots(frac).map((el) => el.tabIndex)).toEqual([-1, 0]); // the floored length still has one tab stop, on the full code
    expect(mount(() => <InputOtp label="  " />).container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("One-time code");
    expect(mount(() => <InputOtp label={123 as any} />).container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("One-time code");
    expect(mount(() => <InputOtp label="  " aria-label="Upload" />).container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Upload");
    expect(mount(() => <InputOtp type={"pin" as any} />).container.querySelector<HTMLInputElement>(".ds-input-otp__slot")!.getAttribute("inputmode")).toBe("numeric");
    const truthy = mount(() => <InputOtp disabled={"false" as any} invalid={1 as any} />).container;
    expect(slots(truthy).every((el) => !el.disabled && !el.hasAttribute("aria-invalid"))).toBe(true);
    expect(truthy.querySelector(".ds-input-otp")!.classList.contains("ds-input-otp--invalid")).toBe(false);
    expect(mount(() => <InputOtp class={123 as any} />).container.querySelector(".ds-input-otp")!.className.trim()).toBe("ds-input-otp");
    expect(mount(() => <InputOtp name="  " />).container.querySelector("input[type=hidden]")).toBeNull();
    expect(mount(() => <InputOtp name=" code " />).container.querySelector<HTMLInputElement>("input[type=hidden]")!.name).toBe("code");
    expect(values(mount(() => <InputOtp defaultValue={1234 as any} />).container)).toEqual(["1", "2", "3", "4", "", ""]);
    expect(values(mount(() => <InputOtp value={123 as any} />).container)).toEqual(["1", "2", "3", "", "", ""]);
  });
  it("typing skips rejected characters, auto-advances, and fires onComplete each time the code becomes complete", async () => {
    const onComplete = vi.fn();
    const { container, user } = mount(() => <InputOtp length={4} onComplete={onComplete} />);
    const s = slots(container);
    await user.click(s[3]); // a tap past the first empty slot lands on the first empty one
    expect(document.activeElement).toBe(s[0]);
    await user.keyboard("1a2");
    expect(values(container)).toEqual(["1", "2", "", ""]);
    expect(document.activeElement).toBe(s[2]);
    expect(onComplete).not.toHaveBeenCalled();
    await user.keyboard("34");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
    expect(document.activeElement).toBe(s[3]);
    await user.keyboard("{Backspace}"); // on a filled slot: clears it and stays
    expect(values(container)).toEqual(["1", "2", "3", ""]);
    expect(document.activeElement).toBe(s[3]);
    await user.keyboard("5");
    expect(onComplete.mock.calls).toEqual([["1234"], ["1235"]]);

    // Non-function callbacks are ignored, not thrown on: the slots still fill and advance.
    const bad = mount(() => <InputOtp length={2} onChange={"nope" as any} onComplete={42 as any} />);
    const bs = slots(bad.container);
    await user.click(bs[0]);
    await user.keyboard("12");
    expect(values(bad.container)).toEqual(["1", "2"]);
    expect(document.activeElement).toBe(bs[1]);
  });
  it("is a single tab stop on the slot where input goes next; arrows stop there; Backspace on an empty slot clears the one before", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <><button>before</button><InputOtp length={4} defaultValue="12" onChange={onChange} /><button>after</button></>);
    const s = slots(container);
    expect(s.map((el) => el.tabIndex)).toEqual([-1, -1, 0, -1]);
    await user.click(container.querySelector("button")!);
    await user.tab();
    expect(document.activeElement).toBe(s[2]);
    await user.tab();
    expect(document.activeElement!.textContent).toBe("after");
    await user.click(s[1]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(s[0]);
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(s[2]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(s[0]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(s[2]);
    await user.keyboard("{ArrowLeft}{Delete}"); // Delete clears the focused slot and stays there.
    expect(document.activeElement).toBe(s[1]);
    expect(values(container)).toEqual(["1", "", "", ""]);
    await user.keyboard("{Backspace}"); // On an empty slot: clears the one before and moves there.
    expect(document.activeElement).toBe(s[0]);
    expect(s[0].value).toBe("");
    await user.keyboard("{Backspace}"); // On an empty first slot there is nothing to clear: no duplicate onChange.
    expect(document.activeElement).toBe(s[0]);
    expect(values(container)).toEqual(["", "", "", ""]);
    expect(onChange.mock.calls).toEqual([["1"], [""]]);
    expect(s.map((el) => el.tabIndex)).toEqual([0, -1, -1, -1]);
  });
  it("an input event keeps only a character typed next to the old one, and an emptied slot clears (Android Backspace)", async () => {
    const { container } = mount(() => <InputOtp length={3} defaultValue="12" />);
    const s = slots(container);
    s[0].focus();
    s[0].value = "17"; s[0].setSelectionRange(2, 2); // caret after the old "1", as after a tap on a phone
    s[0].dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
    expect(values(container)).toEqual(["7", "2", ""]);
    expect(document.activeElement).toBe(s[1]);
    input(s[1], "");
    await settle();
    expect(values(container)).toEqual(["7", "", ""]);
    expect(document.activeElement).toBe(s[1]);
  });
  it.each([
    ["pasted", undefined, " 12-34 ", "1234"],
    ["autofilled (no maxlength)", undefined, "1234", "1234"],
    ["pasted with type=text", "text", " a1-B2 ", "a1B2"],
  ] as const)("a whole code %s into the first slot fills every slot and fires onComplete once", async (how, type, text, code) => {
    const onComplete = vi.fn(), onChange = vi.fn();
    const { container } = mount(() => <InputOtp length={4} type={type} onComplete={onComplete} onChange={onChange} />);
    const first = slots(container)[0];
    expect(first.hasAttribute("maxlength")).toBe(false);
    if (how.startsWith("autofilled")) input(first, text); else paste(first, text);
    await settle();
    expect(values(container).join("")).toBe(code);
    expect(onChange).toHaveBeenLastCalledWith(code);
    expect(onComplete.mock.calls).toEqual([[code]]);
  });
  it("controlled: shows value, reports an edit through onChange and changes only when the prop does", async () => {
    const onChange = vi.fn();
    const [value, setValue] = createSignal("12");
    const { container, user } = mount(() => <InputOtp length={3} value={value()} onChange={onChange} />);
    expect(values(container)).toEqual(["1", "2", ""]);
    expect(container.querySelector(".ds-input-otp")!.hasAttribute("value")).toBe(false);
    await user.click(slots(container)[2]);
    await user.keyboard("3");
    expect(onChange).toHaveBeenCalledWith("123");
    expect(values(container)).toEqual(["1", "2", ""]);
    setValue("123"); flush();
    expect(values(container)).toEqual(["1", "2", "3"]);
  });
});
