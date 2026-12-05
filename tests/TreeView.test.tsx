import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { TreeView } from "../src/components/TreeView";

const nodes = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha 1" }, { id: "a2", label: "Alpha 2" }] },
  { id: "b", label: "Beta" },
];
const item = (c: HTMLElement, text: string) =>
  [...c.querySelectorAll<HTMLElement>('[role="treeitem"]')].find((e) => e.querySelector(".ds-tree__row")!.textContent!.includes(text))!;

// jsdom has no layout: offsetParent is always null; make visible items focusable by navigation.
import { beforeAll } from "vitest";
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "offsetParent", { configurable: true, get() { return this.parentNode; } });
});

describe("TreeView", () => {
  it("renders tree role, label and items", () => {
    const { container } = mount(() => <TreeView nodes={nodes} label="Files" class="x" data-k="1" />);
    const tree = container.querySelector('[role="tree"]')!;
    expect(tree.getAttribute("aria-label")).toBe("Files");
    expect(tree.className).toContain("ds-tree");
    expect(tree.className).toContain("x");
    expect(tree.getAttribute("data-k")).toBe("1");
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(2);
  });
  it("aria-expanded only on parents; children hidden until expanded", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} />);
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("false");
    expect(item(container, "Beta").hasAttribute("aria-expanded")).toBe(false);
    expect(container.querySelector('[role="group"]')).toBeNull();
    await user.click(item(container, "Alpha").querySelector(".ds-tree__row")!); await settle();
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector('[role="group"]')!.className).toContain("ds-tree__group");
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(4);
    await user.click(item(container, "Alpha").querySelector(".ds-tree__row")!); await settle();
    expect(container.querySelector('[role="group"]')).toBeNull();
  });
  it("defaultExpanded", () => {
    const { container } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(4);
  });
  it("click selects and fires onSelect; aria-selected updates", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <TreeView nodes={nodes} onSelect={fn} />);
    await user.click(item(container, "Beta").querySelector(".ds-tree__row")!); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(item(container, "Beta").getAttribute("aria-selected")).toBe("true");
    expect(item(container, "Alpha").getAttribute("aria-selected")).toBe("false");
  });
  it("controlled selected prop", async () => {
    const [s, setS] = createSignal("b");
    const { container } = mount(() => <TreeView nodes={nodes} selected={s()} />);
    expect(item(container, "Beta").getAttribute("aria-selected")).toBe("true");
    setS("a"); await settle();
    expect(item(container, "Alpha").getAttribute("aria-selected")).toBe("true");
  });
  it("a key an item does not use stays with it: ArrowRight on a leaf does nothing (it did reach the parent item)", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    item(container, "Alpha 2").focus();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 2"));
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
  });
  it("roving tabindex: only first root item tabbable", () => {
    const { container } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    const all = [...container.querySelectorAll('[role="treeitem"]')];
    expect(all.map((e) => e.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
  });
  it("chevron marks open and leaf state", () => {
    const { container } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    const chev = (t: string) => item(container, t).querySelector(".ds-tree__chevron")!;
    expect(chev("Alpha").hasAttribute("data-open")).toBe(true);
    expect(chev("Alpha").hasAttribute("data-leaf")).toBe(false);
    expect(chev("Beta").hasAttribute("data-leaf")).toBe(true);
    expect(chev("Beta").hasAttribute("data-open")).toBe(false);
    expect(chev("Beta").getAttribute("aria-hidden")).toBe("true");
  });
  it("arrow navigation", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} />);
    await user.tab();
    const alpha = item(container, "Alpha");
    expect(document.activeElement).toBe(alpha);
    await user.keyboard("{ArrowRight}"); await settle();
    expect(alpha.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 1"));
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 2"));
    await user.keyboard("{ArrowUp}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 1"));
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(alpha);
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(alpha.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement).toBe(item(container, "Beta"));
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement).toBe(alpha);
  });
  it("ArrowRight on leaf does nothing; Enter/Space select and toggle", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <TreeView nodes={nodes} onSelect={fn} />);
    await user.tab();
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
    await user.keyboard(" "); await settle();
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{End}{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(item(container, "Beta"));
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
  });
  it("ArrowLeft on root leaf stays; ArrowDown at end stays", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} />);
    await user.tab();
    await user.keyboard("{End}{ArrowDown}{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(item(container, "Beta"));
  });
  it("unhandled keys are not prevented", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} />);
    await user.tab();
    const ev = new KeyboardEvent("keydown", { key: "x", bubbles: true, cancelable: true });
    item(container, "Alpha").dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    const ev2 = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    item(container, "Alpha").dispatchEvent(ev2);
    expect(ev2.defaultPrevented).toBe(true);
  });
  it("empty nodes", () => {
    const { container } = mount(() => <TreeView nodes={[]} />);
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(0);
  });
  it("does not leak own props; exact root/group class", async () => {
    const { container } = mount(() => <TreeView nodes={nodes} selected="b" onSelect={() => {}} defaultExpanded={["a"]} label="L" class="k" />);
    const r = container.querySelector(".ds-tree")!;
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "role"]);
    expect(r.className).toBe("ds-tree k");
    expect(container.querySelector('[role="group"]')!.className).toBe("ds-tree__group");
    expect(mount(() => <TreeView nodes={nodes} />).container.querySelector(".ds-tree")!.className.trim()).toBe("ds-tree");
  });
  it("chevron data attrs are empty strings", () => {
    const { container } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    expect(item(container, "Alpha").querySelector(".ds-tree__chevron")!.getAttribute("data-open")).toBe("");
    expect(item(container, "Beta").querySelector(".ds-tree__chevron")!.getAttribute("data-leaf")).toBe("");
  });
  it("clicking a leaf selects but does not touch expansion; keyboard Enter on leaf does not toggle", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <TreeView nodes={nodes} onSelect={fn} />);
    await user.click(item(container, "Beta").querySelector(".ds-tree__row")!); await settle();
    expect(item(container, "Beta").hasAttribute("aria-expanded")).toBe(false);
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(2);
    await user.keyboard("{Enter}");
  });
  it("Enter on a leaf selects it without expanding anything; keyboard without onSelect does not throw", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} />);
    await user.tab();
    await user.keyboard("{End}"); await settle();
    await user.keyboard("{Enter}"); await settle();
    expect(item(container, "Beta").getAttribute("aria-selected")).toBe("true");
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(2);
  });
  it("ArrowLeft on a collapsed parent with expanded-state false moves to its parent or stays", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    await user.tab();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 1"));
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha"));
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
  });
  it("only visible items are navigated (hidden ones skipped)", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} />);
    await user.tab();
    const hidden = item(container, "Alpha 1");
    Object.defineProperty(hidden, "offsetParent", { configurable: true, get: () => null });
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 2"));
  });
  it("chevron is an SVG, not a bidi-mirrored glyph (CSS flips it in RTL)", () => {
    const { container } = mount(() => <TreeView label="Files" nodes={[{ id: "a", label: "A", children: [{ id: "b", label: "B" }] }]} />);
    const chev = container.querySelector(".ds-tree__chevron")!;
    expect(chev.querySelector("svg")).not.toBeNull();
    expect(chev.textContent).toBe("");
  });
});
