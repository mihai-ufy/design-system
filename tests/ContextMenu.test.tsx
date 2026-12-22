import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { mount, settle, painted, useStyles } from "./helpers";
import { ContextMenu } from "../packages/core/src/components/ContextMenu";
import { DirectionProvider } from "../packages/core/src/components/Direction";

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
  // Degenerate input used to crash (a null entry), draw phantom/unnamed items (a string reads as its
  // characters, a blank label), keep javascript: hrefs, honour truthy non-boolean disabled, or open an
  // empty menu that stranded focus while suppressing the browser's menu. Cleaned entries now open only
  // when something is selectable, and only boolean true disables.
  it.each<{
    name: string; items: unknown; disabled?: unknown; native: boolean; texts: string[] | null;
    hrefs?: (string | null)[]; ariaDisabled?: (string | null)[]; clickFirst?: boolean;
  }>([
    { name: "undefined items", items: undefined, native: true, texts: null },
    { name: "string items", items: "Copy", native: true, texts: null },
    { name: "non-object entries", items: [null, "x", 42], native: true, texts: null },
    { name: "group without items", items: [{ type: "group", label: "G" }], native: true, texts: null },
    { name: "blank label only", items: [{ label: "   " }], native: true, texts: null },
    { name: "only disabled items", items: [{ label: "X", disabled: true }], native: true, texts: null },
    { name: "only separators", items: [{ type: "separator" }], native: true, texts: null },
    { name: "group of only disabled items", items: [{ type: "group", label: "G", items: [{ label: "X", disabled: true }] }], native: true, texts: null },
    { name: "javascript: href stays as a plain item", items: [{ label: "Evil", href: "javascript:alert(1)" }], native: false, texts: ["Evil"], hrefs: [null] },
    { name: "non-function onSelect clicks without throwing and closes", items: [{ label: "X", onSelect: "yes" }], native: false, texts: ["X"], clickFirst: true },
    { name: "disabled:'false' item is enabled", items: [{ label: "X", disabled: "false" }], native: false, texts: ["X"], ariaDisabled: [null] },
    { name: "usable entries survive among unusable ones", items: [{ label: "Copy" }, null, { label: " " }, { label: "Paste", disabled: "false" }], native: false, texts: ["Copy", "Paste"], ariaDisabled: [null, null] },
    { name: "disabled:'false' does not disable the area", items: [{ label: "One" }], disabled: "false", native: false, texts: ["One"] },
    { name: "disabled area leaves the native menu", items: [{ label: "One" }], disabled: true, native: true, texts: null },
  ])("degenerate: %s", async ({ items: propItems, disabled, native, texts, hrefs, ariaDisabled, clickFirst }) => {
    const { container, user } = mount(() => <ContextMenu items={propItems as never} disabled={disabled as never}>Area</ContextMenu>);
    const a = area(container);
    expect(a.getAttribute("data-disabled")).toBe(disabled === true ? "" : null);
    expect(await rightClick(a)).toBe(native);
    expect(!!menu()).toBe(!native);
    if (texts === null) return;
    expect(items().map((i) => i.querySelector(".ds-menu__label")!.textContent)).toEqual(texts);
    if (hrefs) expect(items().map((i) => i.getAttribute("href"))).toEqual(hrefs);
    if (ariaDisabled) expect(items().map((i) => i.getAttribute("aria-disabled"))).toEqual(ariaDisabled);
    if (clickFirst) { await user.click(items()[0]); await settle(); expect(menu()).toBeNull(); }
  });

  it("disabling while open closes the menu", async () => {
    let setDisabled!: (v: boolean) => void;
    const { container } = mount(() => {
      const [d, set] = createSignal(false); setDisabled = set;
      return <ContextMenu disabled={d()} items={[{ label: "One" }]}>Area</ContextMenu>;
    });
    await rightClick(area(container));
    expect(menu()).not.toBeNull();
    setDisabled(true); flush();
    expect(menu()).toBeNull();
    expect(area(container).getAttribute("data-disabled")).toBe("");
  });

  it("trigger and menu stay inside narrow hosts: box-sizing, viewport caps and breaking labels", async () => {
    useStyles("packages/core/src/components/Menu.css", "packages/core/src/components/ContextMenu.css");
    const { container } = mount(() => <ContextMenu items={[{ label: "UnbreakableLabel" }]}>UnbreakableWord</ContextMenu>);
    const trigger = getComputedStyle(area(container));
    expect([trigger.boxSizing, trigger.maxWidth, trigger.minWidth, trigger.overflowWrap]).toEqual(["border-box", "100%", "0px", "anywhere"]);
    await rightClick(area(container));
    const panel = getComputedStyle(menu()!);
    // jsdom resolves calc(100vw - 16px) against its 1024x768 viewport: the cap is the viewport minus 8px a side.
    expect([panel.boxSizing, panel.maxWidth, panel.maxHeight, panel.overflowY]).toEqual(["border-box", `${window.innerWidth - 16}px`, `${window.innerHeight - 16}px`, "auto"]);
    const label = getComputedStyle(items()[0].querySelector(".ds-menu__label")!);
    expect([label.minWidth, label.overflowWrap]).toEqual(["0px", "anywhere"]);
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
