import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { mount, settle, useStyles } from "./helpers";
import { SwipeableDrawer } from "../packages/core/src/components/SwipeableDrawer";
import { Button } from "../packages/core/src/components/Button";

const dlg = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
const strip = (root: ParentNode = document) => root.querySelector(".ds-swipeable-drawer__swipe") as HTMLElement | null;

function ptr(el: Element, type: string, x: number, y = 0, pointerType: "touch" | "mouse" = "touch") {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType, isPrimary: true, clientX: x, clientY: y }));
}

/** A drag on the panel from (x0, y0) to (x1, y1), with a move in between. */
async function dragPanel(x0: number, y0: number, x1: number, y1 = 0, pointerType: "touch" | "mouse" = "touch") {
  const el = dlg()!;
  ptr(el, "pointerdown", x0, y0, pointerType); await settle();
  ptr(el, "pointermove", x1, y1, pointerType); await settle();
  ptr(el, "pointerup", x1, y1, pointerType); await settle();
}

describe("SwipeableDrawer", () => {
  it("opens via trigger, labels the dialog and closes on Escape", async () => {
    const fn = vi.fn();
    const { user, container } = mount(() => <SwipeableDrawer trigger={<button>Open</button>} title="T" description="D" onOpenChange={fn}><p>Body</p></SwipeableDrawer>);
    expect(dlg()).toBeNull();
    await user.click(container.querySelector("button")!); await settle();
    expect(dlg()).not.toBeNull();
    expect(dlg()!.getAttribute("aria-labelledby")).toBe(document.querySelector(".ds-drawer__title")!.id);
    expect(document.querySelector(".ds-drawer__body")!.textContent).toBe("Body");
    await user.keyboard("{Escape}"); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
    expect(dlg()).toBeNull();
  });

  it.each([[undefined, "ds-drawer--right"], ["left", "ds-drawer--left"], ["bottom", "ds-drawer--bottom"], ["bogus" as never, "ds-drawer--right"]] as const)(
    "side %s -> %s", async (side, cls) => {
      mount(() => <SwipeableDrawer defaultOpen title="x" side={side} />);
      await settle();
      expect(dlg()!.className).toContain(cls);
      expect(dlg()!.className).toContain("ds-swipeable-drawer");
    });

  it("a drag past a third of the panel closes it; a short drag snaps back", async () => {
    const fn = vi.fn();
    mount(() => <SwipeableDrawer defaultOpen title="x" onOpenChange={fn} />);
    await settle();
    await dragPanel(200, 0, 240); // 40px: below the 140px (420/3) threshold
    expect(dlg()).not.toBeNull();
    expect(dlg()!.style.transform).toBe("");
    expect(fn).not.toHaveBeenCalledWith(false);
    await dragPanel(200, 0, 360); // 160px past the threshold
    expect(fn).toHaveBeenCalledWith(false);
    expect(dlg()).toBeNull();
  });

  it("the panel follows the drag while it is dragging", async () => {
    mount(() => <SwipeableDrawer defaultOpen title="x" />);
    await settle();
    const el = dlg()!;
    ptr(el, "pointerdown", 200); await settle();
    ptr(el, "pointermove", 260); await settle();
    expect(el.style.transform).toBe("translateX(60px)");
    expect(el.classList.contains("ds-swipeable-drawer--dragging")).toBe(true);
    ptr(el, "pointerup", 260); await settle();
    expect(el.style.transform).toBe("");
    expect(el.classList.contains("ds-swipeable-drawer--dragging")).toBe(false);
  });

  it("a left panel closes on a leftward drag, not a rightward one", async () => {
    mount(() => <SwipeableDrawer defaultOpen title="x" side="left" />);
    await settle();
    await dragPanel(200, 0, 40); // 160px towards the edge
    expect(dlg()).toBeNull();
    mount(() => <SwipeableDrawer defaultOpen title="x" side="left" />);
    await settle();
    await dragPanel(200, 0, 360); // away from the edge: clamps at 0
    expect(dlg()).not.toBeNull();
  });

  it("a bottom panel closes on a downward drag", async () => {
    mount(() => <SwipeableDrawer defaultOpen title="x" side="bottom" />);
    await settle();
    await dragPanel(0, 200, 0, 360); // 160px down, past 320/3
    expect(dlg()).toBeNull();
  });

  it("a mouse drag, a vertical scroll and a disabled swipe do not close", async () => {
    mount(() => <SwipeableDrawer defaultOpen title="x" />);
    await settle();
    await dragPanel(200, 0, 400, 0, "mouse");
    expect(dlg()).not.toBeNull();
    await dragPanel(200, 0, 210, 120); // perpendicular: a scroll, not a swipe
    expect(dlg()).not.toBeNull();
    expect(dlg()!.style.transform).toBe("");
  });

  it("disableSwipeToClose keeps the panel on a drag", async () => {
    mount(() => <SwipeableDrawer defaultOpen title="x" disableSwipeToClose />);
    await settle();
    await dragPanel(200, 0, 420);
    expect(dlg()).not.toBeNull();
    expect(dlg()!.style.transform).toBe("");
  });

  it("a swipe strip drags the closed drawer open; a short or mouse drag does not", async () => {
    const fn = vi.fn();
    const { container } = mount(() => <SwipeableDrawer trigger={<button>Open</button>} title="x" onOpenChange={fn} />);
    await settle();
    expect(dlg()).toBeNull();
    expect(strip(container)).not.toBeNull();
    expect(strip(container)!.style.width).toBe("20px");
    ptr(strip(container)!, "pointerdown", 10); await settle();
    ptr(strip(container)!, "pointermove", 0); await settle(); // 10px: below OPEN_DISTANCE
    ptr(strip(container)!, "pointerup", 0); await settle();
    expect(dlg()).toBeNull();
    ptr(strip(container)!, "pointerdown", 10); await settle();
    ptr(strip(container)!, "pointermove", -60); await settle(); // 70px towards the edge
    ptr(strip(container)!, "pointerup", -60); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(dlg()).not.toBeNull();
    expect(strip(container)).toBeNull(); // no strip while open
  });

  it("disableSwipeToOpen draws no strip; only boolean true disables", async () => {
    const a = mount(() => <SwipeableDrawer trigger={<button>Open</button>} title="x" disableSwipeToOpen />);
    await settle();
    expect(strip(a.container)).toBeNull();
    const b = mount(() => <SwipeableDrawer trigger={<button>Open</button>} title="x" disableSwipeToOpen={"true" as never} />);
    await settle();
    expect(strip(b.container)).not.toBeNull();
  });

  it("swipeAreaWidth sizes the strip; a degenerate value reads as 20", async () => {
    const a = mount(() => <SwipeableDrawer trigger={<button>Open</button>} title="x" swipeAreaWidth={32} side="bottom" />);
    await settle();
    expect(strip(a.container)!.style.height).toBe("32px");
    expect(strip(a.container)!.className).toContain("ds-swipeable-drawer__swipe--bottom");
    const b = mount(() => <SwipeableDrawer trigger={<button>Open</button>} title="x" swipeAreaWidth={-5} />);
    await settle();
    expect(strip(b.container)!.style.width).toBe("20px");
  });

  it("styles: dragging kills the animation; side panels keep the perpendicular scroll axis", async () => {
    useStyles("packages/core/src/components/Drawer.css", "packages/core/src/components/SwipeableDrawer.css");
    mount(() => <SwipeableDrawer defaultOpen title="x" side="bottom" />);
    await settle();
    const el = dlg()!;
    ptr(el, "pointerdown", 0, 200); await settle();
    ptr(el, "pointermove", 0, 260); await settle();
    expect(getComputedStyle(el).animationName).toBe("none");
    // jsdom computed style drops touch-action, so assert the declarations in the stylesheet itself.
    const css = readFileSync("packages/core/src/components/SwipeableDrawer.css", "utf8");
    expect(css).toContain(".ds-swipeable-drawer--left, .ds-swipeable-drawer--right { touch-action: pan-y; }");
    expect(css).toContain(".ds-swipeable-drawer--bottom { touch-action: pan-x; }");
  });
});
