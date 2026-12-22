import { describe, it, expect, vi, beforeAll } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { TreeView } from "../packages/core/src/components/TreeView";

const nodes = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha 1" }, { id: "a2", label: "Alpha 2" }] },
  { id: "b", label: "Beta" },
];
const item = (c: HTMLElement, text: string) =>
  [...c.querySelectorAll<HTMLElement>('[role="treeitem"]')].find((e) => e.querySelector(".ds-tree__row")!.textContent!.includes(text))!;
const row = (c: HTMLElement, text: string) => item(c, text).querySelector<HTMLElement>(".ds-tree__row")!;
const keydown = (el: HTMLElement, key: string) => {
  const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  el.dispatchEvent(ev);
  return ev;
};

// jsdom has no layout: offsetParent is always null; make visible items focusable by navigation.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "offsetParent", { configurable: true, get() { return this.parentNode; } });
});

describe("TreeView", () => {
  it("renders a labelled tree with one tab stop; open branches show a group; forwards attributes, not its own props", () => {
    const { container } = mount(() => (
      <TreeView nodes={nodes} selected="b" onSelect={() => {}} defaultExpanded={["a"]} label="L" class="k" data-k="1" aria-label="ignored" />
    ));
    const r = container.querySelector<HTMLElement>(".ds-tree")!;
    expect(r.tagName).toBe("UL");
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "data-k", "role"]);
    expect(r.getAttribute("role")).toBe("tree");
    expect(r.getAttribute("aria-label")).toBe("L");
    expect(r.getAttribute("data-k")).toBe("1");
    expect(r.className).toBe("ds-tree k");
    expect(container.querySelector('[role="group"]')!.className).toBe("ds-tree__group");
    const all = [...container.querySelectorAll('[role="treeitem"]')];
    expect(all.length).toBe(4);
    expect(all.map((e) => e.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
    expect(item(container, "Beta").getAttribute("aria-selected")).toBe("true");
    const chev = (t: string) => item(container, t).querySelector(".ds-tree__chevron")!;
    expect(chev("Alpha").getAttribute("data-open")).toBe("");
    expect(chev("Alpha").hasAttribute("data-leaf")).toBe(false);
    expect(chev("Beta").getAttribute("data-leaf")).toBe("");
    expect(chev("Beta").hasAttribute("data-open")).toBe(false);
    expect(chev("Beta").getAttribute("aria-hidden")).toBe("true");
    // An SVG, not a bidi-mirrored glyph (CSS flips it in RTL).
    expect(chev("Alpha").querySelector("svg")).not.toBeNull();
    expect(chev("Alpha").textContent).toBe("");

    // An aria-label attribute is dropped even without label; aria-labelledby passes through.
    const bare = mount(() => <TreeView nodes={nodes} aria-label="ignored" aria-labelledby="h" />).container;
    const br = bare.querySelector(".ds-tree")!;
    expect([...br.attributes].map((a) => a.name).sort()).toEqual(["aria-labelledby", "class", "role"]);
    expect(br.className.trim()).toBe("ds-tree");
    expect([...bare.querySelectorAll('[role="treeitem"]')].map((e) => e.getAttribute("tabindex"))).toEqual(["0", "-1"]);
    expect(bare.querySelector('[role="group"]')).toBeNull();
    expect(mount(() => <TreeView nodes={[]} />).container.querySelectorAll('[role="treeitem"]').length).toBe(0);
  });
  it("a click selects the item and opens or closes its branch; onSelect gets the id each time, also on a re-pick", async () => {
    const { container, user } = mount(() => <TreeView nodes={nodes} />);
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("false");
    expect(item(container, "Beta").hasAttribute("aria-expanded")).toBe(false);
    expect(container.querySelector('[role="group"]')).toBeNull();
    await user.click(row(container, "Alpha")); await settle();
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
    expect(item(container, "Alpha").getAttribute("aria-selected")).toBe("true");
    expect(container.querySelector('[role="group"]')!.className).toContain("ds-tree__group");
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(4);
    await user.click(row(container, "Alpha")); await settle();
    expect(container.querySelector('[role="group"]')).toBeNull();

    // A leaf: selected, nothing expands; Enter on it (focused by the click) picks it again.
    const fn = vi.fn();
    const b = mount(() => <TreeView nodes={nodes} onSelect={fn} />).container;
    await user.click(row(b, "Beta")); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(item(b, "Beta").getAttribute("aria-selected")).toBe("true");
    expect(item(b, "Alpha").getAttribute("aria-selected")).toBe("false");
    expect(item(b, "Beta").hasAttribute("aria-expanded")).toBe(false);
    expect(b.querySelectorAll('[role="treeitem"]').length).toBe(2);
    await user.keyboard("{Enter}"); await settle();
    expect(fn.mock.calls).toEqual([["b"], ["b"]]);
    expect(b.querySelectorAll('[role="treeitem"]').length).toBe(2);
  });
  it("controlled selected: a click reports the id, the prop decides the selection; expansion stays internal", async () => {
    const [s, setS] = createSignal("b");
    const fn = vi.fn();
    const { container, user } = mount(() => <TreeView nodes={nodes} selected={s()} onSelect={fn} />);
    expect(item(container, "Beta").getAttribute("aria-selected")).toBe("true");
    await user.click(row(container, "Alpha")); await settle();
    expect(fn).toHaveBeenCalledWith("a");
    expect(item(container, "Alpha").getAttribute("aria-selected")).toBe("false");
    expect(item(container, "Alpha").getAttribute("aria-expanded")).toBe("true");
    setS("a"); await settle();
    expect(item(container, "Alpha").getAttribute("aria-selected")).toBe("true");
    expect(item(container, "Beta").getAttribute("aria-selected")).toBe("false");
  });
  it.each([
    { dir: "ltr", fwd: "ArrowRight", back: "ArrowLeft" },
    { dir: "rtl", fwd: "ArrowLeft", back: "ArrowRight" },
  ])("keys ($dir, no onSelect): arrows move, open and close, Home/End jump, Enter selects; other keys pass through", async ({ dir, fwd, back }) => {
    document.documentElement.dir = dir;
    try {
      const { container, user } = mount(() => <TreeView nodes={nodes} />);
      await user.tab();
      const alpha = item(container, "Alpha");
      expect(document.activeElement).toBe(alpha);
      await user.keyboard(`{${fwd}}`); await settle();
      expect(alpha.getAttribute("aria-expanded")).toBe("true");
      await user.keyboard(`{${fwd}}`); await settle();
      expect(document.activeElement).toBe(item(container, "Alpha 1"));
      await user.keyboard("{ArrowDown}"); await settle();
      expect(document.activeElement).toBe(item(container, "Alpha 2"));
      await user.keyboard("{ArrowUp}"); await settle();
      expect(document.activeElement).toBe(item(container, "Alpha 1"));
      await user.keyboard(`{${back}}`); await settle();
      expect(document.activeElement).toBe(alpha);
      expect(alpha.getAttribute("aria-expanded")).toBe("true");
      await user.keyboard(`{${back}}`); await settle();
      expect(alpha.getAttribute("aria-expanded")).toBe("false");
      // At the end Down stays, and back on a root leaf has no parent to go to.
      await user.keyboard(`{End}{ArrowDown}{${back}}`); await settle();
      const beta = item(container, "Beta");
      expect(document.activeElement).toBe(beta);
      expect(container.querySelector('[aria-selected="true"]')).toBeNull();
      // Forward on a leaf is not the item's key: not prevented, focus stays.
      expect(keydown(beta, fwd).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(beta);
      await user.keyboard("{Enter}"); await settle();
      expect(beta.getAttribute("aria-selected")).toBe("true");
      expect(alpha.getAttribute("aria-selected")).toBe("false");
      expect(container.querySelectorAll('[role="treeitem"]').length).toBe(2);
      await user.keyboard("{Home}"); await settle();
      expect(document.activeElement).toBe(alpha);
      expect(keydown(alpha, "x").defaultPrevented).toBe(false);
      expect(keydown(alpha, "ArrowDown").defaultPrevented).toBe(true);
    } finally { document.documentElement.dir = ""; }
  });
  it("Enter and Space select and toggle; back from a child goes to its open parent; a nested leaf keeps ArrowRight; hidden items are skipped", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <TreeView nodes={nodes} defaultExpanded={["a"]} onSelect={fn} />);
    const alpha = item(container, "Alpha");
    await user.tab();
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a");
    expect(alpha.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard(" "); await settle();
    expect(alpha.getAttribute("aria-expanded")).toBe("true");
    expect(fn).toHaveBeenCalledTimes(2);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 1"));
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(alpha);
    expect(alpha.getAttribute("aria-expanded")).toBe("true");
    // ArrowRight on a nested leaf must not reach the parent item (which would move focus to its first child).
    await user.keyboard("{End}{ArrowUp}{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 2"));
    expect(alpha.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("a2");
    expect(item(container, "Alpha 2").getAttribute("aria-selected")).toBe("true");
    expect(alpha.getAttribute("aria-selected")).toBe("false");
    await user.keyboard("{Home}"); await settle();
    Object.defineProperty(item(container, "Alpha 1"), "offsetParent", { configurable: true, get: () => null });
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(item(container, "Alpha 2"));
    await user.keyboard("{End}{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(item(container, "Beta"));
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
  });

  it.each([
    // A non-array nodes reads as no nodes, not as its characters.
    [{ nodes: "ab" as any }, [], [], null],
    [{ nodes: undefined as any }, [], [], null],
    // Non-objects, blank/non-string ids and blank labels draw nothing (first id wins); a string `children` is a leaf.
    [{ nodes: [null, "x", 42, { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha 1" }] }, { id: "a", label: "Duplicate" }, { id: "  ", label: "Blank id" }, { id: 42 as any, label: "Number" }, { id: "blank", label: "   " }, { id: "leaf", label: "Leaf", children: "xy" as any }] }, ["Alpha", "Leaf"], ["false", null], null],
    // A duplicate id inside a branch is dropped, so expanding the branch opens only the first claim.
    [{ nodes: [{ id: "a", label: "A", children: [{ id: "a", label: "A-child" }, { id: "a1", label: "A 1" }] }], defaultExpanded: ["a"] }, ["A", "A 1"], ["true", null], null],
    // A string defaultExpanded must not match character-wise; blank/duplicate/unknown entries drop.
    [{ nodes: [{ id: "a", label: "A", children: [{ id: "a1", label: "A 1" }] }, { id: "b", label: "B", children: [{ id: "b1", label: "B 1" }] }], defaultExpanded: "ab" as any }, ["A", "B"], ["false", "false"], null],
    [{ nodes: [{ id: "a", label: "A", children: [{ id: "a1", label: "A 1" }] }, { id: "b", label: "B", children: [{ id: "b1", label: "B 1" }] }], defaultExpanded: ["a", "a", "zzz", "", 42] as any }, ["A", "A 1", "B"], ["true", null, "false"], null],
    // A blank tree label draws no aria-label; a node without an id is not selected by an unselected tree.
    [{ nodes: [{ id: "a", label: "A" }], label: "  " }, ["A"], [null], null],
    [{ nodes: [{ label: "No id" } as any, { id: "b", label: "Beta" }] }, ["Beta"], [null], null],
    [{ nodes: [{ id: "a", label: "A" }], label: "L" }, ["A"], [null], "L"],
  ])("degenerate nodes %j sanitize to %j / %j", (props, labels, expanded, ariaLabel) => {
    const { container } = mount(() => <TreeView {...props} />);
    const items = [...container.querySelectorAll<HTMLElement>('[role="treeitem"]')];
    expect(items.map((e) => e.querySelector(".ds-tree__row")!.textContent!.trim())).toEqual(labels);
    expect(items.map((e) => e.getAttribute("aria-expanded"))).toEqual(expanded);
    expect(container.querySelectorAll('[aria-selected="true"]').length).toBeLessThanOrEqual(1);
    expect(container.querySelector(".ds-tree")!.getAttribute("aria-label")).toBe(ariaLabel);
  });

  it("long words break inside the label instead of pushing the chevron out", () => {
    useStyles("packages/core/src/components/TreeView.css");
    const { container } = mount(() => (
      <TreeView nodes={[{ id: "a", label: "averylongunbreakablewordthatmustbreak" }]} />
    ));
    const label = getComputedStyle(container.querySelector(".ds-tree__label")!);
    expect(label.minWidth).toBe("0px");
    expect(label.overflowWrap).toBe("anywhere");
    const row = getComputedStyle(container.querySelector(".ds-tree__row")!);
    expect(row.minWidth).toBe("0px");
    expect(row.maxWidth).toBe("100%");
    expect(getComputedStyle(container.querySelector(".ds-tree__chevron")!).flexShrink).toBe("0");
  });
});
