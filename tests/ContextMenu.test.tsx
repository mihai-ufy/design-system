import { describe, it, expect, vi } from "vitest";
import { flush } from "solid-js";
import { mount, settle, painted } from "./helpers";
import { ContextMenu } from "../src/components/ContextMenu";
import { DirectionProvider } from "../src/components/Direction";

const menu = () => document.querySelector('[role="menu"]') as HTMLElement | null;
const items = () => Array.from(document.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
const area = (c: HTMLElement) => c.querySelector(".ds-context-menu__trigger") as HTMLElement;
const contextmenu = (el: HTMLElement, x: number, y: number) =>
  el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 }));
/** Right-clicks `el` at (x, y); returns whether the browser's own menu would still show (the event wasn't cancelled). */
const rightClick = async (el: HTMLElement, x = 10, y = 10) => {
  const native = contextmenu(el, x, y);
  await settle();
  return native;
};
const pointer = (el: HTMLElement, type: string, pointerType = "touch") =>
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType, clientX: 40, clientY: 30 }));

describe("ContextMenu", () => {
  it("right-click opens the menu at the pointer instead of the native one, named by the area; another moves it; a click selects and closes, a disabled item does nothing; RTL opens it left of the pointer", async () => {
    // jsdom has no layout: a 1024 × 768 viewport and a 150px-wide menu.
    Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 1024 });
    Object.defineProperty(document.documentElement, "clientHeight", { configurable: true, value: 768 });
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("role") === "menu" ? 150 : 0;
    });
    try {
      const copy = vi.fn(), paste = vi.fn();
      const { container, user } = mount(() => (
        <ContextMenu items={[
          { label: "Copy", shortcut: "Ctrl+C", onSelect: copy },
          { label: "Paste", disabled: true, onSelect: paste },
          { type: "separator" },
          { type: "group", label: "More", items: [{ label: "Delete", danger: true }] },
        ]}>Right click</ContextMenu>
      ));
      const a = area(container);
      expect(a.textContent).toBe("Right click");
      expect(a.hasAttribute("data-expanded")).toBe(false);
      expect(a.hasAttribute("data-disabled")).toBe(false);
      expect(menu()).toBeNull();
      expect(await rightClick(a, 300, 50)).toBe(false);
      const m = menu()!;
      expect(m.className).toBe("ds-menu");
      expect(m.getAttribute("aria-labelledby")).toBe(a.id);
      expect(m.getAttribute("dir")).toBe("ltr");
      expect([m.style.left, m.style.top]).toEqual(["300px", "50px"]);
      expect(a.getAttribute("data-expanded")).toBe("");
      expect(items().map((i) => i.textContent)).toEqual(["CopyCtrl+C", "Paste", "Delete"]);
      expect(document.querySelector(".ds-menu__shortcut")!.textContent).toBe("Ctrl+C");
      expect(document.querySelector(".ds-menu__separator")).not.toBeNull();
      expect(document.querySelector(".ds-menu__group-label")!.textContent).toBe("More");
      expect(document.querySelector(".ds-menu__item--danger")!.textContent).toBe("Delete");
      expect(await rightClick(a, 500, 200)).toBe(false);
      expect(document.querySelectorAll('[role="menu"]')).toHaveLength(1);
      expect([menu()!.style.left, menu()!.style.top]).toEqual(["500px", "200px"]);
      await user.click(items()[1]); await settle();
      expect(paste).not.toHaveBeenCalled();
      expect(menu()).not.toBeNull();
      await user.click(items()[0]); await settle();
      expect(copy).toHaveBeenCalledTimes(1);
      expect(menu()).toBeNull();
      expect(a.hasAttribute("data-expanded")).toBe(false);
      const rtl = mount(() => <DirectionProvider direction="rtl"><ContextMenu items={[{ label: "One" }]}>A</ContextMenu></DirectionProvider>);
      await rightClick(area(rtl.container), 300, 50);
      expect(menu()!.getAttribute("dir")).toBe("rtl");
      expect([menu()!.style.left, menu()!.style.top]).toEqual(["150px", "50px"]);
    } finally {
      width.mockRestore();
      delete (document.documentElement as { clientWidth?: number }).clientWidth;
      delete (document.documentElement as { clientHeight?: number }).clientHeight;
    }
  });
  it("keyboard: opening focuses the menu; arrows reach the first or last item and wrap, Home/End jump, typing jumps, disabled items are skipped; Enter or Space selects (focus stays on the item after paint), Escape closes", async () => {
    const one = vi.fn(), two = vi.fn();
    const { container, user } = mount(() => (
      <ContextMenu items={[{ label: "One", onSelect: one }, { label: "Two", onSelect: two }, { label: "Three" }, { label: "Off", disabled: true }]}><p>Area</p></ContextMenu>
    ));
    const open = async () => {
      await rightClick(area(container));
      await vi.waitFor(() => expect(document.activeElement).toBe(menu()));
    };
    await open();
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
    await painted();
    expect(document.activeElement).toBe(items()[0]);
    await user.keyboard("{Enter}"); await settle();
    expect(one).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
    await open();
    const focused = async (key: string) => { await user.keyboard(key); return items().indexOf(document.activeElement as HTMLElement); };
    expect(await focused("{ArrowUp}")).toBe(2);
    expect(await focused("{ArrowDown}")).toBe(0);
    expect(await focused("{ArrowUp}")).toBe(2);
    expect(await focused("{Home}")).toBe(0);
    expect(await focused("{End}")).toBe(2);
    expect(await focused("t")).toBe(1);
    expect(await focused("h")).toBe(2);
    expect(await focused("{ArrowUp}")).toBe(1);
    await user.keyboard(" "); await settle();
    expect(two).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
    await open();
    await user.keyboard("{Escape}"); await settle();
    expect(menu()).toBeNull();
    expect(area(container).hasAttribute("data-expanded")).toBe(false);
    expect(one).toHaveBeenCalledTimes(1);
  });
  it("a touch or pen press held 700 ms opens it there; a mouse press, or moving, lifting or a right-click first, doesn't; disabled leaves the native menu and ignores presses; triggerClass replaces the class", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const { container } = mount(() => <ContextMenu items={[{ label: "One" }]}>A</ContextMenu>);
      const a = area(container);
      const close = () => { document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); flush(); expect(menu()).toBeNull(); };
      pointer(a, "pointerdown", "mouse"); vi.advanceTimersByTime(700); flush();
      expect(menu()).toBeNull();
      for (const cancel of ["pointermove", "pointerup", "pointercancel"]) {
        pointer(a, "pointerdown"); vi.advanceTimersByTime(600); pointer(a, cancel); vi.advanceTimersByTime(700); flush();
        expect(menu(), cancel).toBeNull();
      }
      pointer(a, "pointerdown"); vi.advanceTimersByTime(699); flush();
      expect(menu()).toBeNull();
      vi.advanceTimersByTime(1); flush();
      expect(menu()!.style.left).toBe("40px");
      close();
      pointer(a, "pointerdown", "pen"); vi.advanceTimersByTime(700); flush();
      expect(menu()!.style.left).toBe("40px");
      close();
      pointer(a, "pointerdown"); vi.advanceTimersByTime(300);
      contextmenu(a, 200, 10); flush();
      expect(menu()!.style.left).toBe("200px");
      vi.advanceTimersByTime(700); flush();
      expect(menu()!.style.left).toBe("200px");
      close();
      const d = mount(() => <ContextMenu disabled items={[{ label: "One" }]}>A</ContextMenu>);
      const da = area(d.container);
      expect(da.getAttribute("data-disabled")).toBe("");
      expect(contextmenu(da, 10, 10)).toBe(true); flush();
      pointer(da, "pointerdown"); vi.advanceTimersByTime(700); flush();
      expect(menu()).toBeNull();
      const t = mount(() => <ContextMenu triggerClass="x" items={[]}>A</ContextMenu>);
      expect(t.container.querySelector(".x")!.className).toBe("x");
      expect(area(t.container)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
