import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../src/components/Resizable";

function setup(opts: { direction?: "horizontal" | "vertical"; onLayout?: (s: number[]) => void; disabled?: boolean;
  secondDefault?: number; secondMin?: number; secondMax?: number } = {}) {
  const m = mount(() => (
    <ResizablePanelGroup direction={opts.direction} onLayout={opts.onLayout}>
      <ResizablePanel defaultSize={30} minSize={20} maxSize={70}>A</ResizablePanel>
      <ResizableHandle withHandle disabled={opts.disabled} />
      <ResizablePanel defaultSize={opts.secondDefault} minSize={opts.secondMin} maxSize={opts.secondMax}>B</ResizablePanel>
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
});
