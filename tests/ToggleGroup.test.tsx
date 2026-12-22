import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { ToggleGroup } from "../packages/core/src/components/ToggleGroup";

const items = [
  { value: "bold", label: "B", "aria-label": "Bold" },
  { value: "italic", label: "I", "aria-label": "Italic" },
  { value: "underline", label: "U", "aria-label": "Underline" },
];
const btns = (c: HTMLElement) => Array.from(c.querySelectorAll("button"));
const pressed = (c: HTMLElement) => btns(c).map((b) => b.getAttribute("aria-pressed"));

describe("ToggleGroup", () => {
  it.each([
    ["defaults", {}, ["ds-togglegroup--default", "ds-togglegroup--horizontal"], "horizontal", "single", ["ds-toggle--default", "ds-toggle--md"]],
    ["given props", { type: "multiple", variant: "outline", size: "sm", orientation: "vertical", class: "zz" },
      ["ds-togglegroup--outline", "ds-togglegroup--vertical", "zz"], "vertical", "multiple", ["ds-toggle--outline", "ds-toggle--sm"]],
    ["unknown props", { type: "many" as never, variant: "filled" as never, size: "xl" as never, orientation: "diagonal" as never },
      ["ds-togglegroup--default", "ds-togglegroup--horizontal"], "horizontal", "single", ["ds-toggle--default", "ds-toggle--md"]],
  ] as const)("renders a group of items with the %s' classes and no leaked props", (_, props, groupClasses, orientation, type, itemClasses) => {
    const { container } = mount(() => <ToggleGroup items={items} aria-label="Format" {...props} />);
    const g = container.querySelector(".ds-togglegroup")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("Format");
    for (const c of groupClasses) expect(g.classList.contains(c)).toBe(true);
    expect(g.getAttribute("data-orientation")).toBe(orientation);
    expect(g.getAttribute("data-type")).toBe(type);
    expect(btns(container)[0].getAttribute("data-value")).toBe("bold");
    expect(btns(container)).toHaveLength(3);
    for (const c of itemClasses) expect(btns(container)[0].classList.contains(c)).toBe(true);
    for (const a of ["items", "variant", "size", "type", "orientation"]) expect(g.hasAttribute(a)).toBe(false);
  });
  it.each([
    // single is the default type: selecting replaces, re-clicking clears.
    [undefined, "bold", [[1, ["false", "true", "false"], "italic"], [1, ["false", "false", "false"], undefined]]],
    ["multiple", ["bold"], [[2, ["true", "false", "true"], ["bold", "underline"]], [0, ["false", "false", "true"], ["underline"]]]],
  ] as const)("uncontrolled type=%s: clicks press and unpress items and fire onChange", async (type, defaultValue, steps) => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ToggleGroup type={type} items={items} defaultValue={defaultValue as string | string[]} onChange={fn} />);
    expect(pressed(container)).toEqual(["true", "false", "false"]);
    for (const [i, after, value] of steps) {
      await user.click(btns(container)[i]);
      await settle();
      expect(pressed(container)).toEqual(after);
      expect(fn).toHaveBeenLastCalledWith(value);
    }
  });
  it.each([
    [undefined, "italic", ["false", "true", "false"], "underline", ["false", "false", "true"]],
    ["multiple", ["bold"], ["true", "false", "false"], ["italic", "underline"], ["false", "true", "true"]],
  ] as const)("controlled type=%s follows value, ignores a click the parent does not apply, and value={undefined} presses nothing", async (type, first, firstPressed, next, nextPressed) => {
    const [v, setV] = createSignal<string | string[] | undefined>(first as string | string[]);
    const { container, user } = mount(() => <ToggleGroup type={type} items={items} value={v()} />);
    expect(pressed(container)).toEqual(firstPressed);
    setV(next as string | string[]);
    await settle();
    expect(pressed(container)).toEqual(nextPressed);
    // Without an onChange that applies it, the click is rejected and must not leak into internal state either:
    // a stale internal value would show up once the parent clears the value.
    await user.click(btns(container)[0]); await settle();
    expect(pressed(container)).toEqual(nextPressed);
    setV(undefined); await settle();
    expect(pressed(container)).toEqual(["false", "false", "false"]);
  });
  it("disabled items cannot be pressed and are skipped by Tab and wrapping arrows; a disabled group disables every item", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ToggleGroup items={[{ value: "x", label: "X", disabled: true }, ...items.slice(0, 2)]} onChange={fn} />);
    await user.click(btns(container)[0]);
    expect(fn).not.toHaveBeenCalled();
    await user.tab();
    expect(document.activeElement).toBe(btns(container)[1]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(btns(container)[2]);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(btns(container)[1]);
    const m = mount(() => <ToggleGroup items={items} disabled onChange={fn} />);
    expect(btns(m.container).every((b) => b.disabled)).toBe(true);
  });
  it.each([
    ["horizontal", "ltr", "{ArrowRight}", "{ArrowLeft}", " "],
    ["vertical", "ltr", "{ArrowDown}", "{ArrowUp}", "{Enter}"],
    // RTL: horizontal arrows follow the visual order.
    ["horizontal", "rtl", "{ArrowLeft}", "{ArrowRight}", " "],
  ] as const)("keyboard (%s, %s): %s moves to the next item, %s back, and %j toggles", async (orientation, dir, next, prev, toggleKey) => {
    document.documentElement.dir = dir === "rtl" ? "rtl" : "";
    try {
      const { container, user } = mount(() => <ToggleGroup items={items} orientation={orientation} />);
      await user.tab();
      expect(document.activeElement).toBe(btns(container)[0]);
      await user.keyboard(next);
      expect(document.activeElement).toBe(btns(container)[1]);
      await user.keyboard(toggleKey);
      await settle();
      expect(pressed(container)).toEqual(["false", "true", "false"]);
      await user.keyboard(prev);
      expect(document.activeElement).toBe(btns(container)[0]);
    } finally { document.documentElement.dir = ""; }
  });
  it("only one item is tabbable: the pressed one, then the last focused one", async () => {
    const { container, user } = mount(() => <><ToggleGroup items={items} defaultValue="italic" /><button>after</button></>);
    const tabindex = () => btns(container).slice(0, 3).map((b) => b.getAttribute("tabindex"));
    expect(tabindex()).toEqual(["-1", "0", "-1"]);
    await user.tab();
    expect(document.activeElement).toBe(btns(container)[1]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(btns(container)[2]);
    expect(tabindex()).toEqual(["-1", "-1", "0"]);
    await user.tab();
    expect(document.activeElement!.textContent).toBe("after");
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(btns(container)[2]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(btns(container)[0]);
  });
  it("a controlled parent that stores onChange's undefined can select and clear again", async () => {
    const [v, setV] = createSignal<string | undefined>("bold");
    const { container, user } = mount(() => <ToggleGroup items={items} value={v()} onChange={(x) => setV(x as string | undefined)} />);
    await user.click(btns(container)[0]); await settle();
    expect(v()).toBe(undefined);
    expect(pressed(container)).toEqual(["false", "false", "false"]);
    await user.click(btns(container)[1]); await settle();
    expect(v()).toBe("italic");
    await user.click(btns(container)[1]); await settle();
    expect(v()).toBe(undefined);
    expect(pressed(container)).toEqual(["false", "false", "false"]);
  });

  it.each([
    ["non-array and junk entries drop, duplicate values keep the first",
      () => <ToggleGroup aria-label="Format" items={[null, "x", { value: "", label: "Empty" }, { value: "bold", label: "B" }, { value: "bold", label: "B2" }, { value: "italic", label: "I" }] as never} />,
      ["bold", "italic"], [false, false], "Format"],
    ["blank labels drop without a name and keep with one; a blank aria-label draws none",
      () => <ToggleGroup aria-label="Format" items={[{ value: "a", label: "  " }, { value: "b", label: "  ", "aria-label": "Bee" }, { value: "c", label: "C", "aria-label": "  " }] as never} />,
      ["b", "c"], [false, false], "Format"],
    ["non-boolean disabled counts as enabled, on items and on the group",
      () => <ToggleGroup aria-label="Format" disabled={1 as never} items={[{ value: "a", label: "A", disabled: "false" as never }, { value: "b", label: "B", disabled: 1 as never }] as never} />,
      ["a", "b"], [false, false], "Format"],
    ["a non-array items draws an empty group, not a crash",
      () => <ToggleGroup aria-label="Format" items={undefined as never} />, [], [], "Format"],
    ["a blank group aria-label draws none",
      () => <ToggleGroup aria-label="  " items={items} />, ["bold", "italic", "underline"], [false, false, false], null],
  ] as const)("degenerate items: %s", (_, render, values, disabled, ariaLabel) => {
    const { container } = mount(render);
    expect(btns(container).map((b) => b.getAttribute("data-value"))).toEqual(values);
    expect(btns(container).map((b) => b.disabled)).toEqual(disabled);
    const g = container.querySelector(".ds-togglegroup")!;
    expect(g.hasAttribute("aria-label")).toBe(ariaLabel !== null);
    if (ariaLabel) expect(g.getAttribute("aria-label")).toBe(ariaLabel);
    const byValue = (v: string) => btns(container).find((b) => b.getAttribute("data-value") === v);
    if (byValue("b") && byValue("c")) expect(byValue("b")!.getAttribute("aria-label")).toBe("Bee");
    if (byValue("c")) expect(byValue("c")!.hasAttribute("aria-label")).toBe(false);
  });
  it.each([
    ["single keeps the first known value",
      (fn) => <ToggleGroup items={items} defaultValue={["italic", "bold"] as never} onChange={fn} />, ["false", "true", "false"], undefined],
    ["controlled unknown value presses none and a click does not leak it in",
      (fn) => <ToggleGroup items={items} value={"nope" as never} onChange={fn} />, ["false", "false", "false"], [0, ["false", "false", "false"], "bold"]],
    ["multiple drops duplicates and unknowns, then toggles from what is left",
      (fn) => <ToggleGroup type="multiple" items={items} defaultValue={["bold", "bold", "nope", 42] as never} onChange={fn} />, ["true", "false", "false"], [1, ["true", "true", "false"], ["bold", "italic"]]],
    ["multiple bare string wraps",
      (fn) => <ToggleGroup type="multiple" items={items} defaultValue={"underline" as never} onChange={fn} />, ["false", "false", "true"], undefined],
  ] as const)("degenerate values: %s", async (_, render, before, step) => {
    const fn = vi.fn();
    const { container, user } = mount(() => render(fn));
    expect(pressed(container)).toEqual(before);
    if (step) {
      const [i, after, value] = step;
      await user.click(btns(container)[i]); await settle();
      expect(pressed(container)).toEqual(after);
      expect(fn).toHaveBeenLastCalledWith(value);
    }
  });
  it("fits a narrow host: group and items are capped and shrinkable, long labels break", () => {
    useStyles("packages/core/src/components/Toggle.css", "packages/core/src/components/ToggleGroup.css");
    const { container } = mount(() => <ToggleGroup items={items} aria-label="Format" />);
    const g = getComputedStyle(container.querySelector(".ds-togglegroup")!);
    expect(g.maxWidth).toBe("100%");
    expect(g.minWidth).toBe("0px");
    const b = getComputedStyle(btns(container)[0]);
    expect(b.flexShrink).toBe("1");
    expect(b.minWidth).toBe("40px"); // the control-height floor survives shrinking
    expect(b.maxWidth).toBe("100%");
    expect(b.overflowWrap).toBe("anywhere");
    expect(b.minHeight).toBe("40px");
  });
});
