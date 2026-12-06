import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { ToggleGroup } from "../src/components/ToggleGroup";

const items = [
  { value: "bold", label: "B", "aria-label": "Bold" },
  { value: "italic", label: "I", "aria-label": "Italic" },
  { value: "underline", label: "U", "aria-label": "Underline" },
];
const btns = (c: HTMLElement) => Array.from(c.querySelectorAll("button"));
const pressed = (c: HTMLElement) => btns(c).map((b) => b.getAttribute("aria-pressed"));

describe("ToggleGroup", () => {
  it.each([
    ["defaults", {}, ["ds-togglegroup--default", "ds-togglegroup--horizontal"], "horizontal", ["ds-toggle--default", "ds-toggle--md"]],
    ["given props", { type: "multiple", variant: "outline", size: "sm", orientation: "vertical", class: "zz" },
      ["ds-togglegroup--outline", "ds-togglegroup--vertical", "zz"], "vertical", ["ds-toggle--outline", "ds-toggle--sm"]],
  ] as const)("renders a group of items with the %s' classes and no leaked props", (_, props, groupClasses, orientation, itemClasses) => {
    const { container } = mount(() => <ToggleGroup items={items} aria-label="Format" {...props} />);
    const g = container.querySelector(".ds-togglegroup")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("Format");
    for (const c of groupClasses) expect(g.classList.contains(c)).toBe(true);
    expect(g.getAttribute("data-orientation")).toBe(orientation);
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
});
