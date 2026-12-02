import { describe, it, expect, vi } from "vitest";
import { mount, settle, painted } from "./helpers";
import { ContextMenu } from "../src/components/ContextMenu";

const menu = () => document.querySelector('[role="menu"]') as HTMLElement | null;
const items = () => Array.from(document.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
const area = (c: HTMLElement) => c.querySelector(".ds-context-menu__trigger") as HTMLElement;
const rightClick = async (el: HTMLElement) => {
  el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 10, clientY: 10, button: 2 }));
  await settle();
};

describe("ContextMenu", () => {
  it("arrow-key focus stays on the item after the menu has painted, so Enter selects it", async () => {
    const one = vi.fn();
    const { container, user } = mount(() => <ContextMenu items={[{ label: "One", onSelect: one }, { label: "Two" }]}><p>Area</p></ContextMenu>);
    await rightClick(area(container));
    await vi.waitFor(() => expect(menu()!.contains(document.activeElement)).toBe(true));
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
    await painted();
    expect(document.activeElement).toBe(items()[0]);
    await user.keyboard("{Enter}"); await settle();
    expect(one).toHaveBeenCalledTimes(1);
  });
  it("renders the trigger area closed", () => {
    const { container } = mount(() => <ContextMenu items={[{ label: "One" }]}>Right click</ContextMenu>);
    expect(area(container).textContent).toBe("Right click");
    expect(menu()).toBeNull();
  });
  it("custom triggerClass", () => {
    const { container } = mount(() => <ContextMenu triggerClass="x" items={[]}>A</ContextMenu>);
    expect(container.querySelector(".x")).not.toBeNull();
  });
  it("opens on contextmenu event and lists items", async () => {
    const { container } = mount(() => <ContextMenu items={[{ label: "One" }, { label: "Two" }]}>A</ContextMenu>);
    await rightClick(area(container));
    expect(menu()!.className).toContain("ds-menu");
    expect(items().map((i) => i.textContent)).toEqual(["One", "Two"]);
  });
  it("select fires onSelect and closes", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ContextMenu items={[{ label: "One", onSelect: fn }]}>A</ContextMenu>);
    await rightClick(area(container));
    await user.click(items()[0]); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });
  it("disabled item does not fire", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ContextMenu items={[{ label: "One", disabled: true, onSelect: fn }]}>A</ContextMenu>);
    await rightClick(area(container));
    await user.click(items()[0]); await settle();
    expect(fn).not.toHaveBeenCalled();
  });
  it("renders separator, group, shortcut, danger", async () => {
    const { container } = mount(() => (
      <ContextMenu items={[
        { label: "Copy", shortcut: "Ctrl+C" },
        { type: "separator" },
        { type: "group", label: "More", items: [{ label: "Delete", danger: true }] },
      ]}>A</ContextMenu>
    ));
    await rightClick(area(container));
    expect(document.querySelector(".ds-menu__shortcut")!.textContent).toBe("Ctrl+C");
    expect(document.querySelector(".ds-menu__separator")).not.toBeNull();
    expect(document.querySelector(".ds-menu__group-label")!.textContent).toBe("More");
    expect(document.querySelector(".ds-menu__item--danger")!.textContent).toBe("Delete");
  });
  it("Escape closes", async () => {
    const { container, user } = mount(() => <ContextMenu items={[{ label: "One" }]}>A</ContextMenu>);
    await rightClick(area(container));
    expect(menu()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(menu()).toBeNull();
  });
  it("disabled does not open", async () => {
    const { container } = mount(() => <ContextMenu disabled items={[{ label: "One" }]}>A</ContextMenu>);
    await rightClick(area(container));
    expect(menu()).toBeNull();
  });
});
