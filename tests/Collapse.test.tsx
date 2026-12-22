import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Collapse, CollapseGroup } from "../packages/core/src/components/Collapse";

const trig = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>(".ds-collapse__trigger")];

describe("Collapse", () => {
  it("is closed by default with aria-expanded=false and toggles", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Collapse title="T" onOpenChange={fn}>Body</Collapse>);
    const t = trig(container)[0];
    expect(t.textContent).toBe("T");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Body");
    await user.click(t); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain("Body");
    expect(t.getAttribute("aria-controls")).toBe(container.querySelector(".ds-collapse__content")!.id);
    await user.click(t); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
  });
  it("defaultOpen", async () => {
    useStyles("packages/core/src/components/Collapse.css");
    const { container } = mount(() => <Collapse title="T" defaultOpen>Body</Collapse>);
    expect(trig(container)[0].getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector(".ds-collapse__body")!.textContent).toBe("Body");
    // Long unbreakable words break inside instead of pushing the chevron out: the title is a flex item,
    // so it needs min-width: 0 to shrink, and the root's overflow-wrap inherits into title and body.
    expect(getComputedStyle(container.querySelector(".ds-collapse")!).overflowWrap).toBe("break-word");
    expect(getComputedStyle(container.querySelector(".ds-collapse__title")!).minWidth).toBe("0px");
    expect(getComputedStyle(container.querySelector(".ds-collapse__body")!).overflowWrap).toBe("break-word");
    // The group must not clip the trigger focus ring (triggers sit 1px inside its border, the ring spreads 3px);
    // the first/last triggers carry the corner radii the group's overflow:hidden used to clip instead.
    const g = mount(() => <CollapseGroup items={[{ value: "a", title: "A", content: "ca" }, { value: "b", title: "B", content: "cb" }]} />);
    expect(getComputedStyle(g.container.querySelector(".ds-collapse-group")!).overflow).toBe("visible");
    const gt = [...g.container.querySelectorAll(".ds-collapse__trigger")];
    expect(getComputedStyle(gt[0]).borderTopLeftRadius).toBe("12px"); // --ds-radius-lg
    expect(getComputedStyle(gt[1]).borderBottomLeftRadius).toBe("12px");
    // Degenerate open/disabled values: only boolean true counts, so a "false" string stays closed and enabled.
    expect(trig(mount(() => <Collapse title="T" defaultOpen={"false" as any}>B</Collapse>).container)[0].getAttribute("aria-expanded")).toBe("false");
    expect((trig(mount(() => <Collapse title="T" disabled={"false" as any}>B</Collapse>).container)[0] as HTMLButtonElement).disabled).toBe(false);
    // A blank or non-string class draws nothing; a non-function onOpenChange is ignored, not called (and not thrown).
    expect(mount(() => <Collapse title="T" class={123 as any}>B</Collapse>).container.querySelector(".ds-collapse")!.className).toBe("ds-collapse ds-collapse--md");
    expect(mount(() => <Collapse title="T" class={"   "}>B</Collapse>).container.querySelector(".ds-collapse")!.className).toBe("ds-collapse ds-collapse--md");
    const badCb = mount(() => <Collapse title="T" onOpenChange={"nope" as any}>B</Collapse>);
    await badCb.user.click(trig(badCb.container)[0]); await settle();
    expect(trig(badCb.container)[0].getAttribute("aria-expanded")).toBe("true");
    // A blank title draws an unnamed chevron-only button, and blank children draw an empty padded panel: draw neither.
    expect(mount(() => <Collapse title={"   "}>B</Collapse>).container.querySelector(".ds-collapse")).toBeNull();
    expect(mount(() => <Collapse title="T" defaultOpen>{""}</Collapse>).container.querySelector(".ds-collapse__content")).toBeNull();
  });
  it("controlled open", async () => {
    expect(trig(mount(() => <Collapse title="T" open={"true" as any}>B</Collapse>).container)[0].getAttribute("aria-expanded")).toBe("false");
    const [o, setO] = createSignal(false);
    const { container, user } = mount(() => <Collapse title="T" open={o()}>Body</Collapse>);
    await user.click(trig(container)[0]); await settle();
    expect(trig(container)[0].getAttribute("aria-expanded")).toBe("false");
    setO(true); await settle();
    expect(trig(container)[0].getAttribute("aria-expanded")).toBe("true");
  });
  it("disabled blocks toggling", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Collapse title="T" disabled onOpenChange={fn}>Body</Collapse>);
    expect((trig(container)[0] as HTMLButtonElement).disabled).toBe(true);
    await user.click(trig(container)[0]); await settle();
    expect(fn).not.toHaveBeenCalled();
  });
  it("keyboard Enter and Space toggle", async () => {
    const { container, user } = mount(() => <Collapse title="T">Body</Collapse>);
    await user.tab();
    await user.keyboard("{Enter}"); await settle();
    expect(trig(container)[0].getAttribute("aria-expanded")).toBe("true");
    await user.keyboard(" "); await settle();
    expect(trig(container)[0].getAttribute("aria-expanded")).toBe("false");
  });
  it("size classes and chevron hidden from AT", () => {
    const a = mount(() => <Collapse title="T" />);
    expect(a.container.querySelector(".ds-collapse")!.className).toContain("ds-collapse--md");
    const b = mount(() => <Collapse title="T" size="lg" />);
    expect(b.container.querySelector(".ds-collapse")!.className).toContain("ds-collapse--lg");
    expect(b.container.querySelector(".ds-collapse__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(mount(() => <Collapse title="T" size={"xl" as any}>B</Collapse>).container.querySelector(".ds-collapse")!.className).toContain("ds-collapse--md");
    expect(mount(() => <CollapseGroup size={"" as any} items={[{ value: "a", title: "A", content: "ca" }]} />).container.querySelector(".ds-collapse-group")!.className).toContain("ds-collapse--md");
  });
});

const items = [
  { value: "a", title: "A", content: "ca" },
  { value: "b", title: "B", content: "cb" },
  { value: "c", title: "C", content: "cc", disabled: true },
];

describe("CollapseGroup", () => {
  it("single type: opening one closes the other; collapsible", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <CollapseGroup items={items} onChange={fn} />);
    const t = trig(container);
    expect(t.map((x) => x.getAttribute("aria-expanded"))).toEqual(["false", "false", "false"]);
    await user.click(t[0]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a"]);
    await user.click(t[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith(["b"]);
    expect(t.map((x) => x.getAttribute("aria-expanded"))).toEqual(["false", "true", "false"]);
    await user.click(t[1]); await settle();
    expect(fn).toHaveBeenLastCalledWith([]);
  });
  it("multiple type allows several open", async () => {
    const { container, user } = mount(() => <CollapseGroup items={items} type="multiple" />);
    const t = trig(container);
    await user.click(t[0]); await user.click(t[1]); await settle();
    expect(t.map((x) => x.getAttribute("aria-expanded"))).toEqual(["true", "true", "false"]);
  });
  it("defaultValue and controlled value", async () => {
    const { container } = mount(() => <CollapseGroup items={items} defaultValue={["b"]} />);
    expect(trig(container)[1].getAttribute("aria-expanded")).toBe("true");
    const messy = mount(() => <CollapseGroup items={[
      null, "x", { value: "", title: "Blank", content: "x" }, { value: "a", title: "A", content: "ca" },
      { value: "a", title: "Dup", content: "dup" }, { value: "b", title: "  ", content: "cb" },
    ] as any} defaultValue={["nope", "a", "a", ""]} />);
    expect(trig(messy.container).length).toBe(1); // null, non-object, blank value, duplicate and blank-title items drop
    expect(trig(messy.container)[0].getAttribute("aria-expanded")).toBe("true"); // unknown/blank/duplicate default values drop
    expect(mount(() => <CollapseGroup items={"x" as any} />).container.querySelector(".ds-collapse__trigger")).toBeNull();
    expect(mount(() => <CollapseGroup class={123 as any} items={[{ value: "a", title: "A", content: "ca" }]} />).container.querySelector(".ds-collapse-group")!.className).toBe("ds-collapse-group ds-collapse--md");
    const badGroup = mount(() => <CollapseGroup items={items} onChange={42 as any} />);
    await badGroup.user.click(trig(badGroup.container)[0]); await settle();
    expect(trig(badGroup.container)[0].getAttribute("aria-expanded")).toBe("true");
    const [v, setV] = createSignal(["a"]);
    const c = mount(() => <CollapseGroup items={items} value={v()} />);
    expect(trig(c.container)[0].getAttribute("aria-expanded")).toBe("true");
    setV(["b"]); await settle();
    expect(trig(c.container)[1].getAttribute("aria-expanded")).toBe("true");
    expect(trig(c.container)[0].getAttribute("aria-expanded")).toBe("false");
  });
  it("disabled item cannot open", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <CollapseGroup items={items} onChange={fn} />);
    await user.click(trig(container)[2]); await settle();
    expect(fn).not.toHaveBeenCalled();
  });
  it("arrow keys move focus between triggers", async () => {
    const { container, user } = mount(() => <CollapseGroup items={items} />);
    await user.tab();
    expect(document.activeElement).toBe(trig(container)[0]);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(trig(container)[1]);
  });
  it("classes and headers", () => {
    const { container } = mount(() => <CollapseGroup items={items} size="sm" />);
    expect(container.querySelector(".ds-collapse-group")!.className).toContain("ds-collapse--sm");
    expect(container.querySelectorAll(".ds-collapse--grouped").length).toBe(3);
    expect(container.querySelectorAll("h3.ds-collapse__header").length).toBe(3);
    const d = mount(() => <CollapseGroup items={items} />);
    expect(d.container.querySelector(".ds-collapse-group")!.className).toContain("ds-collapse--md");
    const blank = mount(() => <CollapseGroup items={[{ value: "a", title: "A", content: "   " }]} defaultValue={["a"]} />);
    expect(trig(blank.container)[0].getAttribute("aria-expanded")).toBe("true");
    expect(blank.container.querySelector(".ds-collapse__content")).toBeNull(); // blank content draws no panel
  });
});

const animEvent = (type: string, animationName: string) => Object.assign(new Event(type), { animationName });

describe("Collapse content presence", () => {
  const animate = () => {
    const style = document.createElement("style");
    style.textContent = ".ds-collapse__content[data-closed] { animation-name: ds-collapse-up; animation-duration: 200ms; }";
    document.head.append(style);
    return () => style.remove();
  };
  it("stays mounted while its closing animation runs, then unmounts", async () => {
    const cleanup = animate();
    try {
      const { container, user } = mount(() => <Collapse title="T" defaultOpen>Body</Collapse>);
      const content = container.querySelector<HTMLElement>(".ds-collapse__content")!;
      expect(content.style.animationName).toBe("none"); // open on first render: no entrance animation
      await user.click(trig(container)[0]); await settle();
      expect(content.isConnected).toBe(true);
      expect(content.hasAttribute("data-closed")).toBe(true);
      expect(content.style.animationName).toBe("");
      expect(content.style.getPropertyValue("--ds-disclosure-height")).toMatch(/px$/);
      content.dispatchEvent(animEvent("animationcancel", "ds-collapse-down")); await settle(); // the cancelled opening animation
      expect(content.isConnected).toBe(true);
      content.dispatchEvent(animEvent("animationend", "ds-collapse-up")); await settle();
      expect(container.querySelector(".ds-collapse__content")).toBeNull();
    } finally { cleanup(); }
  });
  it("is inert while its closing animation runs: Tab skips it and presses miss it", async () => {
    const cleanup = animate();
    try {
      const { container, user } = mount(() => <Collapse title="T" defaultOpen><button>Inside</button></Collapse>);
      const content = container.querySelector<HTMLElement>(".ds-collapse__content")!;
      expect(content.hasAttribute("inert")).toBe(false);
      await user.click(trig(container)[0]); await settle();
      expect(content.isConnected).toBe(true);
      expect(content.hasAttribute("inert")).toBe(true);
      await user.click(trig(container)[0]); await settle(); // reopened mid-animation: usable again
      expect(content.hasAttribute("inert")).toBe(false);
    } finally { cleanup(); }
  });
  it("reopening during the closing animation keeps the same content", async () => {
    const cleanup = animate();
    try {
      const { container, user } = mount(() => <Collapse title="T" defaultOpen>Body</Collapse>);
      const content = container.querySelector(".ds-collapse__content")!;
      await user.click(trig(container)[0]); await settle();
      await user.click(trig(container)[0]); await settle();
      content.dispatchEvent(animEvent("animationend", "ds-collapse-up")); await settle();
      expect(container.querySelector(".ds-collapse__content")).toBe(content);
      expect(content.hasAttribute("data-expanded")).toBe(true);
    } finally { cleanup(); }
  });
  it("root and trigger expose data-expanded / data-closed", async () => {
    const { container, user } = mount(() => <Collapse title="T">Body</Collapse>);
    const root = container.querySelector(".ds-collapse")!;
    expect(root.hasAttribute("data-closed")).toBe(true);
    await user.click(trig(container)[0]); await settle();
    expect(root.hasAttribute("data-expanded")).toBe(true);
    expect(trig(container)[0].hasAttribute("data-expanded")).toBe(true);
    expect(trig(container)[0].getAttribute("type")).toBe("button");
  });
});

describe("Collapse aria-controls", () => {
  it("only points at content that is rendered", async () => {
    const { Disclosure } = await import("../packages/core/src/components/disclosure");
    const { container, user } = mount(() => <Disclosure><Disclosure.Trigger>T</Disclosure.Trigger></Disclosure>);
    const t = container.querySelector("button")!;
    await user.click(t); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(t.hasAttribute("aria-controls")).toBe(false);
  });
  it("group headers carry the section's data attributes", async () => {
    const { container, user } = mount(() => <CollapseGroup items={items} />);
    const h = container.querySelector(".ds-collapse__header")!;
    expect(h.hasAttribute("data-closed")).toBe(true);
    await user.click(trig(container)[0]); await settle();
    expect(h.hasAttribute("data-expanded")).toBe(true);
    expect(container.querySelectorAll(".ds-collapse__header")[2].hasAttribute("data-disabled")).toBe(true);
  });
  it("Collapse and CollapseGroup take a class for the root", () => {
    const { container } = mount(() => <>
      <Collapse title="A" class="one">a</Collapse>
      <CollapseGroup class="two" items={[{ value: "b", title: "B", content: "b" }]} />
    </>);
    expect(container.querySelector(".ds-collapse")!.classList.contains("one")).toBe(true);
    expect(container.querySelector(".ds-collapse-group")!.classList.contains("two")).toBe(true);
  });
});
