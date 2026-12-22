import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { NumberField } from "../packages/core/src/components/NumberField";

const field = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-numberfield")!;
const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>(".ds-numberfield__input")!;
const steps = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>(".ds-numberfield__step")];

describe("NumberField", () => {
  it("renders a labelled input with Increase/Decrease steppers, starting at defaultValue", () => {
    const { container } = mount(() => <NumberField label="Quantity" defaultValue={2} min={1} max={10} />);
    expect(field(container).querySelector("label")!.getAttribute("for")).toBe(input(container).id);
    expect(input(container).value).toBe("2");
    expect(input(container).getAttribute("inputmode")).toBe("decimal");
    const [up, down] = steps(container);
    expect(up.getAttribute("aria-label")).toBe("Increase Quantity");
    expect(down.getAttribute("aria-label")).toBe("Decrease Quantity");
    expect(up.disabled).toBe(false);
    expect(down.disabled).toBe(false);
  });

  it("defaults to min, and a non-finite defaultValue reads as min", () => {
    expect(input(mount(() => <NumberField label="N" min={3} />).container).value).toBe("3");
    expect(input(mount(() => <NumberField label="N" defaultValue={Number.NaN} />).container).value).toBe("0");
  });

  it("stepper buttons move by step and disable at the bounds", async () => {
    const { container, user } = mount(() => <NumberField label="Quantity" defaultValue={1} min={1} max={3} />);
    const [up, down] = steps(container);
    expect(down.disabled).toBe(true);
    await user.click(up);
    expect(input(container).value).toBe("2");
    await user.click(up);
    expect(input(container).value).toBe("3");
    expect(up.disabled).toBe(true);
    await user.click(down);
    expect(input(container).value).toBe("2");
    expect(down.disabled).toBe(false);
  });

  it("ArrowUp/ArrowDown step, PageUp/PageDown move ten steps and Home/End jump to the bounds", async () => {
    const { container, user } = mount(() => <NumberField label="N" defaultValue={0} min={0} max={100} step={5} />);
    const el = input(container);
    el.focus();
    await user.keyboard("{ArrowUp}");
    expect(el.value).toBe("5");
    await user.keyboard("{PageUp}");
    expect(el.value).toBe("55");
    await user.keyboard("{ArrowDown}");
    expect(el.value).toBe("50");
    await user.keyboard("{End}");
    expect(el.value).toBe("100");
    await user.keyboard("{Home}");
    expect(el.value).toBe("0");
    await user.keyboard("{PageDown}");
    expect(el.value).toBe("0");
  });

  it("typing keeps partial text, then blur clamps and rounds the committed value", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <NumberField label="Price" defaultValue={9.5} min={0} max={20} step={0.5} onChange={onChange} />);
    const el = input(container);
    await user.click(el);
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.type(el, "1.");
    expect(el.value).toBe("1.");
    expect(onChange).toHaveBeenLastCalledWith(1);
    await user.tab();
    expect(el.value).toBe("1");
    onChange.mockClear();
    await user.click(el);
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.type(el, "99");
    await user.tab();
    expect(el.value).toBe("20");
    expect(onChange).toHaveBeenLastCalledWith(20);
  });

  it("a non-numeric draft reverts on blur without calling onChange", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <NumberField label="N" defaultValue={4} onChange={onChange} />);
    const el = input(container);
    await user.click(el);
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.type(el, "abc");
    expect(el.value).toBe("abc");
    onChange.mockClear();
    await user.tab();
    expect(el.value).toBe("4");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("rounds a typed value to decimalScale on blur, deriving the scale from step when omitted", async () => {
    const { container, user } = mount(() => <NumberField label="Price" defaultValue={0} step={0.25} />);
    const el = input(container);
    await user.click(el);
    await user.type(el, "1.37");
    await user.tab();
    expect(el.value).toBe("1.37");
    const explicit = mount(() => <NumberField label="Price" defaultValue={0} step={1} decimalScale={2} />);
    const el2 = input(explicit.container);
    await explicit.user.click(el2);
    await explicit.user.type(el2, "2.999");
    await explicit.user.tab();
    expect(el2.value).toBe("3");
  });

  it("a degenerate step reads as 1 and a max below min reads as unbounded", async () => {
    const { container, user } = mount(() => <NumberField label="N" defaultValue={0} step={0} max={-1} />);
    const el = input(container);
    el.focus();
    await user.keyboard("{ArrowUp}");
    expect(el.value).toBe("1");
    expect(steps(container)[0].disabled).toBe(false);
  });

  it("controlled: typing reports onChange but the readout keeps the prop until it changes", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <NumberField label="Seats" value={2} min={1} max={8} onChange={onChange} />);
    const el = input(container);
    await user.click(el);
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.type(el, "5");
    expect(onChange).toHaveBeenLastCalledWith(5);
    // The typed draft shows while editing; blur with no adoption reverts to the prop.
    expect(el.value).toBe("5");
    await user.tab();
    expect(el.value).toBe("2");
    await user.click(steps(container)[0]);
    expect(onChange).toHaveBeenLastCalledWith(3);
    await settle();
    expect(el.value).toBe("2");
  });

  it("hint and error link with aria-describedby; error replaces the hint and marks invalid", () => {
    const { container } = mount(() => <NumberField label="Age" defaultValue={17} hint="Whole years." error="You must be at least 18." />);
    const el = input(container);
    expect(el.getAttribute("aria-invalid")).toBe("true");
    const desc = container.querySelector<HTMLElement>(".ds-field__error")!;
    expect(el.getAttribute("aria-describedby")).toBe(desc.id);
    expect(desc.textContent).toBe("You must be at least 18.");
    expect(container.querySelector(".ds-field__hint")).toBeNull();
    const hinted = mount(() => <NumberField label="Age" hint="Whole years." />);
    const hint = hinted.container.querySelector<HTMLElement>(".ds-field__hint")!;
    expect(input(hinted.container).getAttribute("aria-describedby")).toBe(hint.id);
    expect(input(hinted.container).hasAttribute("aria-invalid")).toBe(false);
    const blank = mount(() => <NumberField label="Age" hint={"  "} error={""} />);
    expect(input(blank.container).hasAttribute("aria-describedby")).toBe(false);
  });

  it("disabled and readOnly only count as boolean true, and take the steppers with them", async () => {
    const { container } = mount(() => <NumberField label="N" defaultValue={1} disabled readOnly />);
    expect(input(container).disabled).toBe(true);
    expect(input(container).readOnly).toBe(true);
    expect(steps(container).every((b) => b.disabled)).toBe(true);
    const stringy = mount(() => <NumberField label="N" defaultValue={1} disabled={"true" as never} readOnly={1 as never} />);
    expect(input(stringy.container).disabled).toBe(false);
    expect(input(stringy.container).readOnly).toBe(false);
    expect(steps(stringy.container).every((b) => !b.disabled)).toBe(true);
  });

  it("unknown size reads as md, affixes draw only when present, and rest forwards to the input", () => {
    const { container } = mount(() => <NumberField label="Price" name="price" placeholder="0.00" data-x="1" size={"xl" as never} prefix={<span>$</span>} />);
    expect(field(container).className).toContain("ds-numberfield--md");
    expect(container.querySelector(".ds-numberfield__affix")!.textContent).toBe("$");
    expect(input(container).getAttribute("name")).toBe("price");
    expect(input(container).getAttribute("placeholder")).toBe("0.00");
    expect(input(container).getAttribute("data-x")).toBe("1");
    const bare = mount(() => <NumberField aria-label="Count" />);
    expect(input(bare.container).getAttribute("aria-label")).toBe("Count");
    expect(steps(bare.container)[0].getAttribute("aria-label")).toBe("Increase Count");
    expect(bare.container.querySelector("label")).toBeNull();
  });

  it("splits the control into two stepper rows from the stylesheet", () => {
    useStyles("packages/core/src/components/NumberField.css");
    const { container } = mount(() => <NumberField label="N" />);
    expect(getComputedStyle(steps(container)[0]).minHeight).toBe("24px");
    expect(getComputedStyle(steps(container)[0]).flexDirection).toBe("row");
  });
});
