import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../packages/core/src/components/Resizable";

// Loosely typed on purpose: the degenerate rows below pass values the public props do not allow.
function setup(opts: Record<string, unknown> = {}) {
  const m = mount(() => (
    <ResizablePanelGroup direction={opts.direction as never} onLayout={opts.onLayout as never}>
      <ResizablePanel defaultSize={opts.firstDefault ?? 30} minSize={opts.firstMin ?? 20} maxSize={opts.firstMax ?? 70}>A</ResizablePanel>
      <ResizableHandle withHandle={("withHandle" in opts ? opts.withHandle : true) as never} disabled={opts.disabled as never} />
      <ResizablePanel defaultSize={opts.secondDefault as never} minSize={opts.secondMin as never} maxSize={opts.secondMax as never}>B</ResizablePanel>
    </ResizablePanelGroup>
  ));
  const group = m.container.querySelector(".ds-resizable") as HTMLElement;
  group.getBoundingClientRect = () => ({ width: 1000, height: 500, top: 0, left: 0, right: 1000, bottom: 500, x: 0, y: 0, toJSON() {} }) as DOMRect;
  const handle = m.container.querySelector("[role=separator]") as HTMLElement;
  const grows = () => Array.from(m.container.querySelectorAll<HTMLElement>("[data-panel]")).map((p) => p.style.flexGrow);
  return { ...m, group, handle, grows };
}
const key = (el: HTMLElement, k: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const ptr = (el: HTMLElement, type: string, x: number, y = 0) => {
  const e = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0 });
  Object.defineProperty(e, "pointerId", { value: 1 });
  el.dispatchEvent(e);
};

describe("Resizable", () => {
  it("renders classes and resolves default sizes", async () => {
    const { group, handle, grows, settle } = setup();
    await settle();
    expect(group.className).toBe("ds-resizable ds-resizable--horizontal");
    expect(grows()).toEqual(["30", "70"]);
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
    expect(handle.querySelector(".ds-resizable__grip")).not.toBeNull();
    // Defaults that do not total 100 are scaled to 100, not left as a 30/30 that renders 50/50.
    const scaled = setup({ secondDefault: 30 });
    await scaled.settle();
    expect(scaled.grows()).toEqual(["50", "50"]);
    expect(scaled.handle.getAttribute("aria-valuenow")).toBe("50");
    const clamped = setup({ secondDefault: 120 });
    await clamped.settle();
    expect(clamped.grows().reduce((a, g) => a + Number(g), 0)).toBeCloseTo(100);
    expect(clamped.handle.getAttribute("aria-valuenow")).toBe("23");
  });
  it("separator ARIA", async () => {
    const { handle, settle } = setup();
    await settle();
    expect(handle.getAttribute("role")).toBe("separator");
    expect(handle.getAttribute("aria-orientation")).toBe("vertical");
    expect(handle.getAttribute("aria-valuemin")).toBe("20");
    expect(handle.getAttribute("aria-valuemax")).toBe("70");
    expect(handle.tabIndex).toBe(0);
    // The floor is raised by what the next panel's max leaves for this one: 100 - 60 = 40, not the panel's own 20.
    const capped = setup({ secondMax: 60 });
    await capped.settle();
    expect(capped.handle.getAttribute("aria-valuemin")).toBe("40");
  });
  it("arrow keys resize and call onLayout", async () => {
    const onLayout = vi.fn();
    const { handle, grows, settle } = setup({ onLayout });
    await settle();
    key(handle, "ArrowRight"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("35");
    expect(grows()).toEqual(["35", "65"]);
    expect(onLayout).toHaveBeenLastCalledWith([35, 65]);
    key(handle, "ArrowLeft"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
  });
  it("vertical group flips orientation and uses up/down keys", async () => {
    const { group, handle, settle } = setup({ direction: "vertical" });
    expect(group.classList.contains("ds-resizable--vertical")).toBe(true);
    expect(handle.getAttribute("aria-orientation")).toBe("horizontal");
    await settle();
    key(handle, "ArrowRight"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
    key(handle, "ArrowDown"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("35");
  });
  it("Home/End jump to limits; min and max are clamped", async () => {
    const { handle, settle } = setup();
    await settle();
    key(handle, "Home"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("20");
    key(handle, "ArrowLeft"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("20");
    key(handle, "End"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
  });
  it("pointer drag resizes using group size", async () => {
    const { handle, settle } = setup();
    await settle();
    ptr(handle, "pointerdown", 300);
    ptr(handle, "pointermove", 400); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("40");
    expect(handle.hasAttribute("data-dragging")).toBe(true);
    ptr(handle, "pointermove", 5000); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
    ptr(handle, "pointerup", 5000); await settle();
    expect(handle.hasAttribute("data-dragging")).toBe(false);
    ptr(handle, "pointermove", 0); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
  });
  it("disabled handle ignores input", async () => {
    const { handle, settle } = setup({ disabled: true });
    await settle();
    expect(handle.getAttribute("aria-disabled")).toBe("true");
    expect(handle.hasAttribute("tabindex")).toBe(false);
    key(handle, "ArrowRight"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
  });

  // Degenerate props read as their defaults, and initial sizes respect min/max even after scaling to 100.
  it.each([
    // Unknown direction gets the horizontal layout instead of an unstyled class and a 1px-less handle.
    ["unknown direction", { direction: "diagonal" }, ["30", "70"], "20", "70"],
    // NaN / infinite / negative / non-number defaults share the remainder instead of resolving to NaN flex-grow.
    ["NaN default", { firstDefault: NaN }, ["50", "50"], "20", "70"],
    ["infinite default", { firstDefault: Infinity }, ["50", "50"], "20", "70"],
    ["negative default", { firstDefault: -30 }, ["50", "50"], "20", "70"],
    ["string default and bounds", { firstDefault: "50", firstMin: "20", firstMax: "70" }, ["50", "50"], "0", "100"],
    // Bounds outside 0..100 clamp instead of leaking negative / over-100 ARIA values.
    ["bounds outside 0..100", { firstMin: -20, firstMax: 150, secondMin: -10, secondMax: 200 }, ["30", "70"], "0", "100"],
    // A max below its min is raised to the min, so the handle's min never exceeds its max.
    ["max below min", { firstMin: 80, firstMax: 20 }, ["80", "20"], "80", "80"],
    // Scaling 10 + 90 to 100 would put the first panel under its own min of 20; the excess moves to the other panel.
    ["scaled size under its min", { firstDefault: 10, firstMin: 20, secondDefault: 90 }, ["20", "80"], "20", "70"],
    // A shared remainder under an unspecified panel's min is repaired the same way.
    ["shared remainder under its min", { secondMin: 80 }, ["20", "80"], "20", "20"],
  ])("%s resolves to usable sizes and 0..100 handle bounds", async (_name, opts, expectedGrows, min, max) => {
    const { group, handle, grows, settle } = setup(opts);
    await settle();
    expect(grows()).toEqual(expectedGrows);
    expect(group.classList.contains("ds-resizable--horizontal")).toBe(true);
    expect(group.getAttribute("data-orientation")).toBe("horizontal");
    expect(handle.getAttribute("aria-valuemin")).toBe(min);
    expect(handle.getAttribute("aria-valuemax")).toBe(max);
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThanOrEqual(Number(min));
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeLessThanOrEqual(Number(max));
  });

  it("non-boolean flags and a non-function onLayout read as absent", async () => {
    const { handle, settle } = setup({ withHandle: "yes", disabled: "false", onLayout: "nope" });
    await settle();
    expect(handle.querySelector(".ds-resizable__grip")).toBeNull();
    expect(handle.hasAttribute("aria-disabled")).toBe(false);
    expect(handle.tabIndex).toBe(0);
    key(handle, "ArrowRight"); await settle();
    expect(handle.getAttribute("aria-valuenow")).toBe("35");
  });

  it("group caps at its host and does not force a minimum size", () => {
    useStyles("packages/core/src/components/Resizable.css");
    const { group } = setup();
    expect(getComputedStyle(group).maxWidth).toBe("100%");
    expect(getComputedStyle(group).minWidth).toBe("0px");
    expect(getComputedStyle(group).boxSizing).toBe("border-box");
  });
});
