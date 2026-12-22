import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Toggle } from "../packages/core/src/components/Toggle";

const btn = (c: HTMLElement) => c.querySelector("button")!;
const attrs = (b: HTMLElement) => [...b.attributes].map((a) => a.name).sort();

describe("Toggle", () => {
  it("is an unpressed type=button with default classes; adds variant, size and class, forwards attributes but not its own props or aria-pressed", () => {
    const { container } = mount(() => <Toggle>B</Toggle>);
    const b = btn(container);
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-pressed")).toBe("false");
    expect(b.className).toBe("ds-toggle ds-toggle--default ds-toggle--md");
    expect(attrs(b)).toEqual(["aria-pressed", "class", "type"]);
    const o = btn(mount(() => (
      <Toggle pressed defaultPressed variant="outline" size="lg" onChange={() => {}} class="zz" aria-label="Bold" aria-pressed="mixed" type="submit">B</Toggle>
    )).container);
    expect(o.className).toBe("ds-toggle ds-toggle--outline ds-toggle--lg zz");
    expect(attrs(o)).toEqual(["aria-label", "aria-pressed", "class", "type"]);
    expect(o.getAttribute("aria-label")).toBe("Bold");
    expect(o.type).toBe("submit");
    expect(o.getAttribute("aria-pressed")).toBe("true");
    expect(btn(mount(() => <Toggle size="sm">B</Toggle>).container).className).toBe("ds-toggle ds-toggle--default ds-toggle--sm");
    // Unknown variant/size read as the default they draw as, instead of a class with no stylesheet.
    expect(btn(mount(() => <Toggle variant="filled" size="xl">B</Toggle>).container).className).toBe("ds-toggle ds-toggle--default ds-toggle--md");
  });
  it("pressed text uses the AA primary-text token, sizes use the control heights, and a long label breaks inside", () => {
    useStyles("packages/core/src/components/Toggle.css");
    const { container } = mount(() => <Toggle defaultPressed>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Toggle>);
    const b = btn(container);
    const cs = getComputedStyle(b);
    expect(cs.color).toBe("rgb(79, 70, 229)"); // --ds-primary-text (light), not --ds-primary, which is under AA on the soft fill
    expect(cs.backgroundColor).toBe("rgb(238, 240, 255)"); // --ds-primary-soft
    expect(cs.boxSizing).toBe("border-box");
    expect(cs.minHeight).toBe("40px"); // --ds-control-height-md
    expect(cs.minWidth).toBe("40px");
    expect(cs.maxWidth).toBe("100%");
    expect(cs.overflowWrap).toBe("anywhere");
    expect(getComputedStyle(btn(mount(() => <Toggle size="sm">B</Toggle>).container)).minHeight).toBe("32px");
    expect(getComputedStyle(btn(mount(() => <Toggle size="lg">B</Toggle>).container)).minHeight).toBe("48px");
  });
  it("uncontrolled: a click, Enter or Space flips it and reports the new state; onClick runs first and can't cancel it; disabled does nothing", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Toggle onChange={fn}>B</Toggle>);
    await user.tab();
    await user.keyboard("{Enter}"); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
    await user.keyboard(" "); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("false");
    await user.click(btn(container)); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
    expect(fn).toHaveBeenLastCalledWith(true);
    await user.click(btn(container)); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("false");
    expect(fn).toHaveBeenLastCalledWith(false);
    expect(fn.mock.calls.map((c) => c[0])).toEqual([true, false, true, false]);
    // defaultPressed, and an onClick with no onChange attached.
    const click = vi.fn((e: MouseEvent) => e.preventDefault());
    const d = mount(() => <Toggle defaultPressed onClick={click}>B</Toggle>);
    expect(btn(d.container).getAttribute("aria-pressed")).toBe("true");
    await d.user.click(btn(d.container)); await settle();
    expect(click).toHaveBeenCalledTimes(1);
    expect(click.mock.calls[0][0].defaultPrevented).toBe(true);
    expect(btn(d.container).getAttribute("aria-pressed")).toBe("false");
    const off = vi.fn();
    const x = mount(() => <Toggle disabled onChange={off}>B</Toggle>);
    await x.user.click(btn(x.container)); await settle();
    expect(off).not.toHaveBeenCalled();
    expect(btn(x.container).disabled).toBe(true);
    expect(btn(x.container).getAttribute("aria-pressed")).toBe("false");
  });
  it("controlled: follows pressed; a press only reports the opposite state, after onClick", async () => {
    const order: unknown[] = [];
    const fn = vi.fn((v: boolean) => order.push(v));
    const [p, setP] = createSignal(false);
    const { container, user } = mount(() => <Toggle pressed={p()} onChange={fn} onClick={() => order.push("click")}>B</Toggle>);
    expect(btn(container).getAttribute("aria-pressed")).toBe("false");
    setP(true); await settle();
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith(false);
    expect(order).toEqual(["click", false]);
    expect(btn(container).getAttribute("aria-pressed")).toBe("true");
  });
});
