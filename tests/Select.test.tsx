import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, painted, useStyles } from "./helpers";
import { Select, type SelectProps } from "../packages/core/src/components/Select";
import { Modal } from "../packages/core/src/components/Modal";
import { Popover } from "../packages/core/src/components/Popover";

const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
const trigger = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-select__trigger")!;
const options = () => Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));

const listbox = () => document.querySelector<HTMLElement>("[role=listbox]");
const valueOf = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-select__value")!;

describe("Select", () => {
  it.each([
    [{}, "md", "Select..."],
    [{ size: "sm", placeholder: "Choose" }, "sm", "Choose"],
    [{ size: "lg" }, "lg", "Select..."],
  ] as [Partial<SelectProps>, string, string][])("nothing selected, %o: size %s, placeholder %s; no label, hint or error; submits an empty value", (p, size, placeholder) => {
    const { container } = mount(() => <form><Select options={opts} name="letter" {...p} /></form>);
    const root = container.querySelector(".ds-select")!, t = trigger(container);
    expect(root.classList.contains(`ds-select--${size}`)).toBe(true);
    expect(valueOf(container).textContent).toBe(placeholder);
    expect(valueOf(container).hasAttribute("data-placeholder-shown")).toBe(true);
    expect(t.getAttribute("aria-haspopup")).toBe("listbox");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(t.getAttribute("aria-labelledby")).toBe(valueOf(container).id);
    expect(t.hasAttribute("aria-describedby")).toBe(false);
    expect(container.querySelector(".ds-select__label")).toBeNull();
    expect(container.querySelector(".ds-select__hint")).toBeNull();
    expect(container.querySelector(".ds-select__error")).toBeNull();
    expect(t.hasAttribute("data-invalid")).toBe(false);
    expect(root.hasAttribute("data-invalid")).toBe(false);
    expect(new FormData(container.querySelector("form")!).get("letter")).toBe("");
  });
  it("label, description, error, default value, name and class; opening lists the options and focuses the selected one", async () => {
    const { container, user, settle } = mount(() => (
      <Select options={opts} label="Letter" description="Pick one" error="Required" defaultValue="b" name="letter" class="mine" />
    ));
    const root = container.querySelector(".ds-select")!, t = trigger(container), value = valueOf(container);
    const label = container.querySelector<HTMLElement>(".ds-select__label")!;
    const hint = container.querySelector(".ds-select__hint")!, error = container.querySelector(".ds-select__error")!;
    expect(root.classList.contains("mine")).toBe(true);
    expect(label.textContent).toBe("Letter");
    expect(hint.textContent).toBe("Pick one");
    expect(error.textContent).toBe("Required");
    expect(t.hasAttribute("data-invalid")).toBe(true);
    expect(root.hasAttribute("data-invalid")).toBe(true);
    expect(t.getAttribute("aria-describedby")).toBe(`${hint.id} ${error.id}`);
    expect(t.getAttribute("aria-labelledby")).toBe(`${label.id} ${value.id}`);
    expect(value.textContent).toBe("Beta");
    expect(value.hasAttribute("data-placeholder-shown")).toBe(false);
    const s = container.querySelector<HTMLSelectElement>("select")!;
    expect(s.name).toBe("letter");
    expect(s.value).toBe("b");
    expect(t.hasAttribute("aria-controls")).toBe(false);
    // Clicking the label focuses the trigger.
    await user.click(label);
    expect(document.activeElement).toBe(t);
    await user.click(t); await settle(); await settle();
    const list = listbox()!;
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(t.getAttribute("aria-controls")).toBe(list.id);
    expect(list.getAttribute("aria-labelledby")).toBe(label.id);
    expect(t.hasAttribute("data-expanded")).toBe(true);
    expect(options().map((o) => o.textContent)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(options().map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "true", "false"]);
    expect(options().map((o) => o.getAttribute("aria-disabled"))).toEqual(["false", "false", "true"]);
    expect(options()[1].hasAttribute("data-selected")).toBe(true);
    expect(options().map((o) => !!o.querySelector(".ds-select__check"))).toEqual([false, true, false]);
    // Opening focuses and highlights the selected option.
    expect(document.activeElement).toBe(options()[1]);
    expect(options()[1].hasAttribute("data-highlighted")).toBe(true);
    // The anchor width variable is set on the content (jsdom lays nothing out).
    expect(document.querySelector<HTMLElement>(".ds-select__content")!.style.getPropertyValue("--ds-floating-anchor-width")).toBe("0px");
  });
  it("pointer: hover highlights enabled options, a click picks (not a disabled option), picking the selected one clears it; the trigger and a press outside close", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Select options={opts} onChange={fn} /><p>outside</p></>);
    const t = trigger(container);
    await user.click(t); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    await user.hover(options()[1]); await settle();
    expect(options()[1].hasAttribute("data-highlighted")).toBe(true);
    expect(document.activeElement).toBe(options()[1]);
    await user.hover(options()[2]); await settle();
    expect(options()[2].hasAttribute("data-highlighted")).toBe(false);
    expect(options()[1].hasAttribute("data-highlighted")).toBe(true);
    await user.click(options()[2]); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(listbox()).toBeTruthy();
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(valueOf(container).textContent).toBe("Beta");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    await user.click(t); await settle();
    await user.click(options()[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(null);
    expect(valueOf(container).hasAttribute("data-placeholder-shown")).toBe(true);
    await user.click(t); await settle();
    await user.click(t); await settle();
    expect(listbox()).toBeNull();
    await user.click(t); await settle();
    await user.click(container.querySelector("p")!); await settle();
    expect(listbox()).toBeNull();
    expect(t.getAttribute("aria-expanded")).toBe("false");
  });
  it("keyboard: Enter, Space and Up/Down open, Enter or Space picks, Escape and Tab close without picking; on the closed trigger letters and Left/Right change the value", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <><Select options={opts} onChange={fn} /><button>next</button></>);
    const t = trigger(container);
    const closedOnTrigger = () => {
      expect(listbox()).toBeNull();
      expect(t.getAttribute("aria-expanded")).toBe("false");
      expect(document.activeElement).toBe(t);
    };
    t.focus();
    await user.keyboard("{Enter}"); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(options()[0]);
    await user.keyboard("{Escape}"); await settle();
    closedOnTrigger();
    await user.click(t); await settle();
    await user.keyboard("{ArrowDown}{Escape}"); await settle();
    closedOnTrigger();
    // Tab leaves focus on the trigger, not on the next button.
    await user.click(t); await settle();
    await user.keyboard("{ArrowDown}"); await settle();
    await user.tab(); await settle();
    closedOnTrigger();
    expect(fn).not.toHaveBeenCalled();
    // Space opens on the first option when nothing is selected, and picks.
    await user.keyboard(" "); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(options()[0]);
    await user.keyboard("{ArrowDown} "); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    closedOnTrigger();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{ArrowUp}{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    closedOnTrigger();
    // Closed trigger: letters and Left/Right change the value without opening.
    fn.mockClear();
    await user.keyboard("b"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    await user.keyboard("{ArrowRight}{ArrowRight}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b"); // Gamma is disabled
    expect(fn).toHaveBeenCalledTimes(3);
    expect(valueOf(container).textContent).toBe("Beta");
  });
  it("keyboard: arrows skip disabled options and stop at the ends, Home/End, ArrowUp opens on the last", async () => {
    const opts2 = [{ value: "x", label: "X", disabled: true }, ...opts, { value: "d", label: "Delta" }];
    const { container, user, settle } = mount(() => <Select options={opts2} />);
    const hl = () => options().findIndex((o) => o.hasAttribute("data-highlighted"));
    trigger(container).focus();
    await user.keyboard("{ArrowUp}"); await settle();
    expect(hl()).toBe(4);
    expect(document.activeElement).toBe(options()[4]);
    await user.keyboard("{ArrowUp}"); await settle();
    expect(hl()).toBe(2); // Gamma (3) is disabled
    await user.keyboard("{Home}"); await settle();
    expect(hl()).toBe(1); // X (0) is disabled
    await user.keyboard("{ArrowUp}"); await settle();
    expect(hl()).toBe(1);
    await user.keyboard("{PageDown}"); await settle();
    expect(hl()).toBe(4);
    await user.keyboard("{PageUp}"); await settle();
    expect(hl()).toBe(1);
    await user.keyboard("{End}{ArrowDown}"); await settle();
    expect(hl()).toBe(4);
    expect(document.activeElement).toBe(options()[4]);
  });
  const fruits = [{ value: "ap", label: "Apple" }, { value: "ba", label: "Banana" }, { value: "bl", label: "Blueberry" }, { value: "bo", label: "Boysenberry", disabled: true }, { value: "ch", label: "Cherry" }];
  it("typeahead in the open list: a repeated letter cycles through matches, skipping disabled ones; several letters match a prefix, ignoring case, and Enter picks", async () => {
    const hl = () => options().findIndex((o) => o.hasAttribute("data-highlighted"));
    const a = mount(() => <Select options={fruits} />);
    await a.user.click(trigger(a.container)); await a.settle();
    await a.user.keyboard("b"); await a.settle();
    expect(hl()).toBe(1);
    await a.user.keyboard("b"); await a.settle();
    expect(hl()).toBe(2);
    await a.user.keyboard("b"); await a.settle();
    expect(hl()).toBe(1); // wraps, Boysenberry is disabled
    expect(document.activeElement).toBe(options()[1]);
    await a.user.keyboard("{Escape}"); await a.settle();
    // A second Select: the first one's search is kept for 500ms.
    const fn = vi.fn();
    const b = mount(() => <Select options={fruits} onChange={fn} />);
    await b.user.click(trigger(b.container)); await b.settle();
    await b.user.keyboard("bL"); await b.settle();
    expect(options()[2].hasAttribute("data-highlighted")).toBe(true);
    await b.user.keyboard("{Enter}"); await b.settle();
    expect(fn).toHaveBeenCalledWith("bl");
  });
  it("is controlled by value", async () => {
    const [v, setV] = createSignal("a");
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Select options={opts} value={v()} onChange={fn} />);
    expect(valueOf(container).textContent).toBe("Alpha");
    setV("b"); await settle();
    expect(valueOf(container).textContent).toBe("Beta");
    await user.click(trigger(container)); await settle();
    await user.click(options()[0]); await settle();
    expect(fn).toHaveBeenCalledWith("a");
    expect(valueOf(container).textContent).toBe("Beta"); // until the owner updates value
  });
  it("submits the value with its form, tells form listeners about changes, follows form reset and autofill", async () => {
    const fn = vi.fn();
    const onFormChange = vi.fn();
    const { container, user, settle } = mount(() => (
      <form onChange={onFormChange}><Select options={opts} name="letter" defaultValue="a" onChange={fn} /></form>
    ));
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("letter")).toBe("a");
    await user.click(trigger(container)); await settle();
    await user.click(options()[1]); await settle();
    expect(new FormData(form).get("letter")).toBe("b");
    expect(onFormChange).toHaveBeenCalledTimes(1);
    form.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    expect(valueOf(container).textContent).toBe("Alpha");
    expect(new FormData(form).get("letter")).toBe("a");
    // Autofill sets the hidden select.
    const s = container.querySelector<HTMLSelectElement>("select")!;
    s.value = "b";
    s.dispatchEvent(new Event("change", { bubbles: true })); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    expect(valueOf(container).textContent).toBe("Beta");
  });
  it("does not open when disabled (and is left out of its form) or without options", async () => {
    const a = mount(() => <form><Select options={opts} name="letter" defaultValue="a" disabled /></form>);
    const t = trigger(a.container);
    expect(t.hasAttribute("disabled")).toBe(true);
    expect(t.hasAttribute("data-disabled")).toBe(true);
    expect(a.container.querySelector(".ds-select")!.hasAttribute("data-disabled")).toBe(true);
    await a.user.click(t); await a.settle();
    expect(listbox()).toBeNull();
    expect(new FormData(a.container.querySelector("form")!).has("letter")).toBe(false);
    const b = mount(() => <Select options={[]} />);
    await b.user.click(trigger(b.container)); await b.settle();
    expect(listbox()).toBeNull();
  });
  it("inside a modal: Escape and an outside press close the select only", async () => {
    const { user, settle } = mount(() => <Modal defaultOpen title="Pick"><Select options={opts} /></Modal>);
    await painted(); // the modal has moved focus in
    const t = document.querySelector<HTMLElement>(".ds-select__trigger")!;
    await user.click(t); await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(document.querySelector("[role=dialog]")).toBeTruthy();
    expect(document.activeElement).toBe(t);
    await user.click(t); await settle();
    await user.click(document.querySelector("[role=dialog]")!); await settle();
    expect(document.querySelector("[role=listbox]")).toBeNull();
    expect(document.querySelector("[role=dialog]")).toBeTruthy();
  });
  it("inside a non-modal popover: picking keeps the popover open", async () => {
    const fn = vi.fn();
    const { user, settle } = mount(() => <Popover defaultOpen trigger="Open"><Select options={opts} onChange={fn} /></Popover>);
    await painted(); // the popover has moved focus in
    await user.click(document.querySelector<HTMLElement>(".ds-select__trigger")!); await settle();
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("a");
    expect(document.querySelector(".ds-popover")).toBeTruthy();
    expect(document.activeElement).toBe(document.querySelector(".ds-select__trigger"));
  });

  // One table for every degenerate shape: cleaning must never crash, draw an unnamed/undefined option, or leak a
  // class/attribute with no stylesheet. `native` is the hidden select's options after its empty sentinel.
  it.each([
    [{ options: undefined as any }, { native: [], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 0 }],
    [{ options: "ab" as any }, { native: [], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 0 }],
    [{ options: [null, opts[0], "x", { value: "no-label" } as any, { label: "No value" } as any] }, { native: [["a", "Alpha"]], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 1 }],
    [{ options: [{ value: "a", label: "Alpha" }, { value: "a", label: "Alpha again" }], defaultValue: "a" }, { native: [["a", "Alpha"]], text: "Alpha", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 1 }],
    [{ options: [{ value: 1, label: "One" }, { value: "blank", label: "  " }] as any, defaultValue: "1" }, { native: [["1", "One"]], text: "One", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 1 }],
    [{ options: [{ value: "a", label: "Alpha", disabled: "false" as any }, opts[1]] }, { native: [["a", "Alpha"], ["b", "Beta"]], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 2 }],
    [{ options: opts, size: "xl" as any, placeholder: "   ", defaultValue: "missing" }, { native: [["a", "Alpha"], ["b", "Beta"], ["c", "Gamma"]], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 3 }],
    [{ options: opts, defaultValue: 1 as any }, { native: [["a", "Alpha"], ["b", "Beta"], ["c", "Gamma"]], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 3 }],
    [{ options: opts, disabled: "false" as any, label: " ", description: " ", error: " " }, { native: [["a", "Alpha"], ["b", "Beta"], ["c", "Gamma"]], text: "Select...", size: "md", disabled: false, invalid: false, label: false, hint: false, error: false, open: 3 }],
  ] as [Partial<SelectProps>, { native: [string, string][]; text: string; size: string; disabled: boolean; invalid: boolean; label: boolean; hint: boolean; error: boolean; open: number }][])(
    "sanitizes degenerate props %o", async (p, want) => {
      const { container, user, settle } = mount(() => <Select {...p} />);
      const t = trigger(container);
      expect(container.querySelector(".ds-select")!.classList.contains(`ds-select--${want.size}`)).toBe(true);
      expect(valueOf(container).textContent).toBe(want.text);
      expect((t as HTMLButtonElement).disabled).toBe(want.disabled);
      expect(t.hasAttribute("data-invalid")).toBe(want.invalid);
      expect(container.querySelector(".ds-select__label") !== null).toBe(want.label);
      expect(container.querySelector(".ds-select__hint") !== null).toBe(want.hint);
      expect(container.querySelector(".ds-select__error") !== null).toBe(want.error);
      if (!want.label) expect(t.getAttribute("aria-labelledby")).toBe(valueOf(container).id);
      if (!want.hint && !want.error) expect(t.hasAttribute("aria-describedby")).toBe(false);
      expect([...container.querySelectorAll("select option")].slice(1).map((o) => [o.value, o.textContent])).toEqual(want.native);
      await user.click(t); await settle();
      expect(options().length).toBe(want.open);
      // Only the standard three-option rows carry a disabled option (Gamma, last).
      if (want.native.length === 3) expect(options().map((o) => o.getAttribute("aria-disabled"))).toEqual(["false", "false", "true"]);
    });
  it("long values ellipsize in the trigger and long option labels break inside the listbox", async () => {
    useStyles("packages/core/src/components/Select.css");
    const { container, user, settle } = mount(() => (
      <Select options={[{ value: "long", label: "averylongunbreakablewordthatmustbreak" }]} defaultValue="long" />
    ));
    const value = getComputedStyle(valueOf(container));
    expect(value.minWidth).toBe("0px");
    expect(value.overflow).toBe("hidden");
    expect(value.textOverflow).toBe("ellipsis");
    expect(value.whiteSpace).toBe("nowrap");
    expect(getComputedStyle(trigger(container)).minWidth).toBe("0px");
    await user.click(trigger(container)); await settle();
    const label = getComputedStyle(options()[0].querySelector(".ds-select__item-label")!);
    expect(label.minWidth).toBe("0px");
    expect(label.overflowWrap).toBe("anywhere");
    const content = getComputedStyle(document.querySelector(".ds-select__content")!);
    expect(content.boxSizing).toBe("border-box");
    expect(parseFloat(content.maxWidth)).toBeLessThanOrEqual(window.innerWidth - 16); // calc(100vw - 16px), resolved by jsdom
  });
});
