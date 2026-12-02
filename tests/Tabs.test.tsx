import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Tabs } from "../src/components/Tabs";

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
  it("variant and size classes with defaults", () => {
    const a = mount(() => <Tabs items={items} />);
    const root = a.container.querySelector(".ds-tabs")!;
    expect(root.className).toContain("ds-tabs--underline");
    expect(root.className).toContain("ds-tabs--md");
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
    // NOTE: arrow-key navigation inside Kobalte's Tabs does not fire under jsdom/Solid 2 (library limitation), so it is not covered.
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
  it("empty items renders without crashing", () => {
    const { container } = mount(() => <Tabs items={[]} />);
    expect(tabs(container).length).toBe(0);
  });
  it("applies component classes", () => {
    const { container } = mount(() => <Tabs items={items} />);
    expect(container.querySelector(".ds-tabs__list")).toBeTruthy();
    expect(container.querySelectorAll(".ds-tabs__trigger").length).toBe(3);
    expect(container.querySelector(".ds-tabs__indicator")).toBeTruthy();
    expect(container.querySelector(".ds-tabs__content")).toBeTruthy();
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
  it("passes class to the root", () => {
    const { container } = mount(() => <Tabs items={items} class="mine" />);
    expect(container.querySelector(".ds-tabs")!.classList.contains("mine")).toBe(true);
  });
});
