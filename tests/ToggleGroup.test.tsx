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
  it("renders a group with items, default classes and no leaked props", () => {
    const { container } = mount(() => <ToggleGroup items={items} aria-label="Format" variant="outline" size="sm" class="zz" />);
    const g = container.querySelector(".ds-togglegroup")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("Format");
    expect(g.classList.contains("zz")).toBe(true);
    expect(g.classList.contains("ds-togglegroup--outline")).toBe(true);
    expect(btns(container)).toHaveLength(3);
    expect(btns(container)[0].className).toContain("ds-toggle--outline");
    expect(btns(container)[0].className).toContain("ds-toggle--sm");
    for (const a of ["items", "variant", "size", "type"]) expect(g.hasAttribute(a)).toBe(false);
  });
  it("defaults to single, md, default variant, horizontal", () => {
    const { container } = mount(() => <ToggleGroup items={items} />);
    const g = container.querySelector(".ds-togglegroup")!;
    expect(g.className).toContain("ds-togglegroup--default");
    expect(g.getAttribute("data-orientation")).toBe("horizontal");
    expect(btns(container)[0].className).toContain("ds-toggle--md");
  });
  it("single uncontrolled: selecting replaces, re-click clears, fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ToggleGroup items={items} defaultValue="bold" onChange={fn} />);
    expect(pressed(container)).toEqual(["true", "false", "false"]);
    await user.click(btns(container)[1]);
    await settle();
    expect(pressed(container)).toEqual(["false", "true", "false"]);
    expect(fn).toHaveBeenLastCalledWith("italic");
    await user.click(btns(container)[1]);
    await settle();
    expect(pressed(container)).toEqual(["false", "false", "false"]);
    expect(fn).toHaveBeenLastCalledWith(undefined);
  });
  it("multiple uncontrolled: several can be pressed", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ToggleGroup type="multiple" items={items} defaultValue={["bold"]} onChange={fn} />);
    await user.click(btns(container)[2]);
    await settle();
    expect(pressed(container)).toEqual(["true", "false", "true"]);
    expect(fn).toHaveBeenLastCalledWith(["bold", "underline"]);
  });
  it("controlled single follows value", async () => {
    const [v, setV] = createSignal<string | undefined>("italic");
    const { container } = mount(() => <ToggleGroup items={items} value={v()} />);
    expect(pressed(container)).toEqual(["false", "true", "false"]);
    setV("underline");
    await settle();
    expect(pressed(container)).toEqual(["false", "false", "true"]);
  });
  it("controlled multiple follows value", async () => {
    const [v, setV] = createSignal<string[]>(["bold"]);
    const { container } = mount(() => <ToggleGroup type="multiple" items={items} value={v()} />);
    setV(["italic", "underline"]);
    await settle();
    expect(pressed(container)).toEqual(["false", "true", "true"]);
  });
  it("disabled item cannot be pressed; disabled group blocks all", async () => {
    const fn = vi.fn();
    const it1 = [{ value: "a", label: "A", disabled: true }, { value: "b", label: "B" }];
    const { container, user } = mount(() => <ToggleGroup items={it1} onChange={fn} />);
    await user.click(btns(container)[0]);
    expect(fn).not.toHaveBeenCalled();
    const m = mount(() => <ToggleGroup items={items} disabled onChange={fn} />);
    expect(btns(m.container).every((b) => b.disabled)).toBe(true);
  });
  it("keyboard: arrow keys move focus (horizontal) and Space toggles", async () => {
    const { container, user } = mount(() => <ToggleGroup items={items} />);
    await user.tab();
    expect(document.activeElement).toBe(btns(container)[0]);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(btns(container)[1]);
    await user.keyboard(" ");
    await settle();
    expect(pressed(container)).toEqual(["false", "true", "false"]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(btns(container)[0]);
  });
  it("vertical orientation uses ArrowDown and sets modifier", async () => {
    const { container, user } = mount(() => <ToggleGroup items={items} orientation="vertical" />);
    expect(container.querySelector(".ds-togglegroup")!.classList.contains("ds-togglegroup--vertical")).toBe(true);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(btns(container)[1]);
  });
  it("keyboard: in RTL ArrowLeft moves to the next item (visual order)", async () => {
    document.documentElement.dir = "rtl";
    try {
      const { container, user } = mount(() => <ToggleGroup items={items} />);
      await user.tab();
      expect(document.activeElement).toBe(btns(container)[0]);
      await user.keyboard("{ArrowLeft}");
      expect(document.activeElement).toBe(btns(container)[1]);
      await user.keyboard("{ArrowRight}");
      expect(document.activeElement).toBe(btns(container)[0]);
    } finally { document.documentElement.dir = ""; }
  });
});

describe("ToggleGroup roving tab stop", () => {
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
  it("arrow keys wrap and skip disabled items", async () => {
    const { container, user } = mount(() => <ToggleGroup items={[...items.slice(0, 2), { value: "x", label: "X", disabled: true }]} />);
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(btns(container)[1]);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(btns(container)[0]);
  });
});

describe("ToggleGroup controlled clearing", () => {
  it("a rejected click does not leak into state once the parent clears the value", async () => {
    const [v, setV] = createSignal<string | undefined>("bold");
    const { container, user } = mount(() => <ToggleGroup items={items} value={v()} />);
    await user.click(btns(container)[1]); await settle();
    expect(pressed(container)).toEqual(["true", "false", "false"]);
    setV(undefined); await settle();
    expect(pressed(container)).toEqual(["false", "false", "false"]);
  });
  it("a parent that stores onChange's undefined can select and clear again", async () => {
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
