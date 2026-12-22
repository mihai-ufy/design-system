import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Tabs } from "../packages/core/src/components/Tabs";

const items = [
  { value: "a", label: "Alpha", content: <p>A content</p> },
  { value: "b", label: "Beta", content: <p>B content</p> },
  { value: "c", label: "Gamma", content: <p>C content</p>, disabled: true },
];
const tabs = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[role="tab"]')];

describe("Tabs", () => {
  it("renders tablist with label, tabs and selects the first by default", () => {
    const { container } = mount(() => <Tabs items={items} aria-label="Sections" />);
    const list = container.querySelector('[role="tablist"]')!;
    expect(list.getAttribute("aria-label")).toBe("Sections");
    expect(tabs(container).map((t) => t.textContent)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(tabs(container)[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs(container)[1].getAttribute("aria-selected")).toBe("false");
    const sel = () => Array.from(container.querySelectorAll(".ds-tabs__content[data-selected]")).map((e) => e.textContent);
    expect(sel()).toEqual(["A content"]);
    expect(container.textContent).toContain("B content"); // stays mounted, hidden via CSS
    expect(container.querySelector('[role="tabpanel"]')!.getAttribute("aria-labelledby")).toBe(tabs(container)[0].id);
  });
  it("variant, size and class on the root, with the strip structure", () => {
    const a = mount(() => <Tabs items={items} class="mine" />);
    const root = a.container.querySelector(".ds-tabs")!;
    expect(root.className).toContain("ds-tabs--underline");
    expect(root.className).toContain("ds-tabs--md");
    expect(root.classList.contains("mine")).toBe(true);
    expect(a.container.querySelector(".ds-tabs__list")).toBeTruthy();
    expect(a.container.querySelectorAll(".ds-tabs__trigger").length).toBe(3);
    expect(a.container.querySelector(".ds-tabs__indicator")).toBeTruthy();
    expect(a.container.querySelector(".ds-tabs__content")).toBeTruthy();
    const b = mount(() => <Tabs items={items} variant="secondary" size="lg" />);
    expect(b.container.querySelector(".ds-tabs")!.className).toContain("ds-tabs--secondary");
    expect(b.container.querySelector(".ds-tabs")!.className).toContain("ds-tabs--lg");
  });
  it("clicking changes tab and fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Tabs items={items} onChange={fn} />);
    await user.click(tabs(container)[1]); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(tabs(container)[1].getAttribute("aria-selected")).toBe("true");
    expect(Array.from(container.querySelectorAll(".ds-tabs__content[data-selected]")).map((e) => e.textContent)).toEqual(["B content"]);
  });
  it("defaultValue selects initial tab", () => {
    const { container } = mount(() => <Tabs items={items} defaultValue="b" />);
    expect(tabs(container)[1].getAttribute("aria-selected")).toBe("true");
  });
  it("controlled value does not change without prop update", async () => {
    const [v, setV] = createSignal("a");
    const fn = vi.fn();
    const { container, user } = mount(() => <Tabs items={items} value={v()} onChange={fn} />);
    await user.click(tabs(container)[1]); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(tabs(container)[0].getAttribute("aria-selected")).toBe("true");
    setV("b"); await settle();
    expect(tabs(container)[1].getAttribute("aria-selected")).toBe("true");
  });
  it("roving tabindex: only the selected tab is tabbable and receives focus", async () => {
    const { container, user } = mount(() => <Tabs items={items} defaultValue="b" />);
    expect(tabs(container).map((t) => t.getAttribute("tabindex")).slice(0, 2)).toEqual(["-1", "0"]);
    await user.tab();
    expect(document.activeElement).toBe(tabs(container)[1]);
  });
  it("disabled item cannot be selected", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Tabs items={items} onChange={fn} />);
    expect(tabs(container)[2].hasAttribute("disabled") || tabs(container)[2].getAttribute("aria-disabled") === "true" || tabs(container)[2].hasAttribute("data-disabled")).toBe(true);
    await user.click(tabs(container)[2]); await settle();
    expect(fn).not.toHaveBeenCalled();
  });
  it("disabled prop disables all tabs", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Tabs items={items} disabled onChange={fn} />);
    await user.click(tabs(container)[1]); await settle();
    expect(fn).not.toHaveBeenCalled();
  });
  it("orientation vertical is reflected", () => {
    const { container } = mount(() => <Tabs items={items} orientation="vertical" />);
    expect(container.querySelector('[role="tablist"]')!.getAttribute("aria-orientation")).toBe("vertical");
    const h = mount(() => <Tabs items={items} />);
    expect(h.container.querySelector('[role="tablist"]')!.getAttribute("aria-orientation")).not.toBe("vertical");
  });
  it("a tab strip without content renders no panels, so the selected tab is the only tab stop", async () => {
    const { container, user } = mount(() => (
      <><Tabs items={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]} /><button>after</button></>
    ));
    expect(container.querySelectorAll('[role="tabpanel"]').length).toBe(0);
    expect(container.querySelector(".ds-tabs__panels")).toBeNull();
    expect(tabs(container)[0].hasAttribute("aria-controls")).toBe(false);
    await user.tab();
    expect(document.activeElement).toBe(tabs(container)[0]);
    await user.tab();
    expect(document.activeElement!.textContent).toBe("after");
  });
  it("renders a panel for every item when any item has content", () => {
    const { container } = mount(() => <Tabs items={[{ value: "a", label: "Alpha", content: "A" }, { value: "b", label: "Beta" }]} />);
    expect(container.querySelectorAll(".ds-tabs__content").length).toBe(2);
  });
});

describe("Tabs degenerate props", () => {
  // One table for every malformed-items shape: each row names the tabs that survive, and how many panels draw.
  it.each([
    ["undefined items", undefined, [], 0],
    ["non-array items", "a", [], 0],
    ["empty items", [], [], 0],
    ["null and non-object entries", [null, 42, { value: "a", label: "A" }], ["A"], 0],
    ["blank and non-string values", [{ value: "", label: "Blank" }, { value: "  ", label: "Space" }, { value: null, label: "Null" }, { value: "b", label: "B" }], ["B"], 0],
    ["finite numeric values", [{ value: 42, label: "FortyTwo" }], ["FortyTwo"], 0],
    ["blank labels", [{ value: "a", label: "  " }, { value: "b", label: "" }, { value: "c", label: "C" }], ["C"], 0],
    ["duplicate values keep the first", [{ value: "a", label: "One" }, { value: "a", label: "Two" }, { value: "b", label: "Bee" }], ["One", "Bee"], 0],
    ["only boolean true disables", [{ value: "a", label: "A", disabled: "false" as any }, { value: "b", label: "B", disabled: true }], ["A", "B"], 0],
    ["blank content draws no panels", [{ value: "a", label: "A", content: "  " }], ["A"], 0],
  ] as const)("items: %s", (_name, raw, labels, panels) => {
    const { container } = mount(() => <Tabs items={raw as any} />);
    expect(tabs(container).map((t) => t.textContent)).toEqual(labels);
    expect(container.querySelectorAll('[role="tabpanel"]').length).toBe(panels);
    const ids = tabs(container).map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("unknown variant, size and orientation fall back; disabled, onChange, aria-label and class sanitize", async () => {
    const { container, user } = mount(() => (
      <Tabs items={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} variant={"weird" as any} size={"xxl" as any}
        orientation={"diagonal" as any} disabled={"false" as any} onChange={"nope" as any} aria-label={"  " as any} class={123 as any} />
    ));
    const root = container.querySelector(".ds-tabs")!;
    expect(root.className).toContain("ds-tabs--underline");
    expect(root.className).toContain("ds-tabs--md");
    expect(root.className).not.toContain("123");
    expect(root.className).not.toContain("weird");
    expect(container.querySelector('[role="tablist"]')!.getAttribute("data-orientation")).toBe("horizontal");
    expect(container.querySelector('[role="tablist"]')!.hasAttribute("aria-label")).toBe(false);
    expect(tabs(container)[0].hasAttribute("disabled")).toBe(false);
    // A non-function onChange must not throw on selection.
    await user.click(tabs(container)[1]); await settle();
    expect(tabs(container)[1].getAttribute("aria-selected")).toBe("true");
  });
});

describe("Tabs keyboard", () => {
  it("arrow keys move focus and select, skipping disabled tabs and wrapping; Home/End jump", async () => {
    const fn = vi.fn();
    const scrolls: unknown[] = [];
    (HTMLElement.prototype as any).scrollIntoView = function (...args: unknown[]) { scrolls.push(args[0]); };
    try {
    const { container, user } = mount(() => <Tabs items={items} onChange={fn} />);
    await user.tab();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[1]);
    expect(fn).toHaveBeenLastCalledWith("b");
    expect(tabs(container)[1].getAttribute("aria-selected")).toBe("true");
    expect(tabs(container).map((t) => t.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"]);
    await user.keyboard("{ArrowRight}"); await settle(); // Gamma is disabled: wraps to Alpha
    expect(document.activeElement).toBe(tabs(container)[0]);
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[1]);
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[0]);
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[1]);
    expect(fn).toHaveBeenLastCalledWith("b");
    // The newly focused tab is scrolled into the strip (it can sit beyond its right edge).
    expect(scrolls.length).toBeGreaterThan(0);
    expect(scrolls.at(-1)).toEqual({ block: "nearest", inline: "nearest" });
    } finally { delete (HTMLElement.prototype as any).scrollIntoView; }
  });
  it("vertical tabs use Up/Down; Left/Right do nothing", async () => {
    const { container, user } = mount(() => <Tabs items={items} orientation="vertical" />);
    await user.tab();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[0]);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[1]);
    await user.keyboard("{ArrowUp}"); await settle();
    expect(document.activeElement).toBe(tabs(container)[0]);
  });
  it("in RTL ArrowLeft moves to the next tab", async () => {
    document.documentElement.dir = "rtl";
    try {
      const { container, user } = mount(() => <Tabs items={items} />);
      await user.tab();
      await user.keyboard("{ArrowLeft}"); await settle();
      expect(document.activeElement).toBe(tabs(container)[1]);
    } finally { document.documentElement.dir = ""; }
  });
  it("controlled tabs keep the selection but move focus until the parent updates", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Tabs items={items} value="a" onChange={fn} />);
    await user.tab();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(tabs(container)[0].getAttribute("aria-selected")).toBe("true");
  });
  it("panels are labelled tab stops and ids survive values with spaces", () => {
    const { container } = mount(() => <Tabs items={[{ value: "a b", label: "AB", content: "x" }]} />);
    const tab = tabs(container)[0];
    const panel = container.querySelector('[role="tabpanel"]')!;
    expect(tab.id).not.toContain(" ");
    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("tabindex")).toBe("0");
  });
  it("positions the indicator under the selected tab", async () => {
    useStyles("packages/core/src/components/Tabs.css");
    const { container } = mount(() => <Tabs items={items} />);
    await settle();
    const ind = container.querySelector<HTMLElement>(".ds-tabs__indicator")!;
    expect(ind.style.getPropertyValue("--ds-tabs-indicator-size")).toMatch(/px$/);
    expect(ind.style.getPropertyValue("--ds-tabs-indicator-offset")).toMatch(/px$/);
    // A strip wider than its container scrolls inside itself instead of pushing tabs off the page,
    // tabs do not shrink below their label, and a long word in a panel breaks inside the panel.
    const list = container.querySelector(".ds-tabs__list")!;
    expect(getComputedStyle(list).overflowX).toBe("auto");
    expect(getComputedStyle(list).overflowY).toBe("hidden");
    expect(getComputedStyle(tabs(container)[0]).flexShrink).toBe("0");
    expect(getComputedStyle(container.querySelector(".ds-tabs")!).minWidth).toBe("0px");
    expect(getComputedStyle(container.querySelector(".ds-tabs__content")!).overflowWrap).toBe("break-word");
    // Narrow hosts: root/list/panels/trigger cap at their host, and a vertical trigger wraps
    // its label instead of clipping it past the list.
    for (const el of [container.querySelector(".ds-tabs")!, list, container.querySelector(".ds-tabs__panels")!, tabs(container)[0]])
      expect(getComputedStyle(el).boxSizing).toBe("border-box");
    expect(getComputedStyle(container.querySelector(".ds-tabs")!).maxWidth).toBe("100%");
    expect(getComputedStyle(list).maxWidth).toBe("100%");
    const vertical = mount(() => <Tabs items={items} orientation="vertical" />);
    const vTrigger = vertical.container.querySelector(".ds-tabs__trigger")!;
    expect(getComputedStyle(vTrigger).whiteSpace).toBe("normal");
    expect(getComputedStyle(vTrigger).overflowWrap).toBe("anywhere");
    // The vertical list is capped so the panels keep width in a narrow host.
    expect(getComputedStyle(vertical.container.querySelector(".ds-tabs__list")!).flexBasis).toBe("50%");
  });
});

describe("Tabs selection is always valid", () => {
  it("a disabled first tab is not selected by default", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <Tabs items={[{ value: "a", label: "A", disabled: true }, { value: "b", label: "B", content: "b" }]} onChange={fn} />);
    await settle();
    expect(tabs(container).map((t) => t.getAttribute("aria-selected"))).toEqual(["false", "true"]);
    expect(fn).toHaveBeenCalledWith("b");
  });
  it("removing the selected item selects the first enabled one", async () => {
    const [list, setList] = createSignal(items);
    const { container, user } = mount(() => <Tabs items={list()} />);
    await user.click(tabs(container)[1]); await settle();
    setList([items[0], items[2]]); await settle();
    expect(tabs(container).map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false"]);
    expect(container.querySelectorAll(".ds-tabs__content[data-selected]").length).toBe(1);
  });
  it("a panel with focusable content is not itself a tab stop", () => {
    const { container } = mount(() => <Tabs items={[{ value: "a", label: "A", content: <button>in</button> }]} />);
    expect(container.querySelector('[role="tabpanel"]')!.hasAttribute("tabindex")).toBe(false);
  });
  it("ids stay unique for values differing only in escaped characters", () => {
    const { container } = mount(() => <Tabs items={[{ value: "a.b", label: "1" }, { value: "a_2eb", label: "2" }]} />);
    const [x, y] = tabs(container);
    expect(x.id).not.toBe(y.id);
  });
});
