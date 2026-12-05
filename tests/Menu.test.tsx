import { describe, it, expect, vi } from "vitest";
import { mount, settle, painted } from "./helpers";
import { createSignal } from "solid-js";
import { Menu } from "../src/components/Menu";
import { Modal } from "../src/components/Modal";

const menu = () => document.querySelector('[role="menu"]') as HTMLElement | null;
const items = () => Array.from(document.querySelectorAll('[role="menuitem"]')) as HTMLElement[];

describe("Menu", () => {
  it("trigger has aria-haspopup, class and aria-label", () => {
    const { container } = mount(() => <Menu trigger="Actions" aria-label="More" items={[]} />);
    const t = container.querySelector("button")!;
    expect(t.className).toBe("ds-btn ds-btn--secondary ds-btn--md ds-btn--square ds-menu__trigger");
    expect(t.getAttribute("aria-haspopup")).toBe("true");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(t.getAttribute("aria-label")).toBe("More");
    expect(menu()).toBeNull();
  });
  it("custom triggerClass", () => {
    const { container } = mount(() => <Menu trigger="A" triggerClass="x" items={[]} />);
    expect(container.querySelector("button")!.className).toBe("x");
  });
  it("triggerVariant and triggerSize style the trigger like a Button of that variant and size", () => {
    const { container } = mount(() => <Menu trigger="A" triggerVariant="ghost" triggerSize="sm" items={[]} />);
    expect(container.querySelector("button")!.className).toBe("ds-btn ds-btn--ghost ds-btn--sm ds-btn--square ds-menu__trigger");
  });
  it("opens on click and lists items", async () => {
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "One" }, { label: "Two" }]} />);
    await user.click(container.querySelector("button")!); await settle();
    expect(menu()!.className).toBe("ds-menu");
    expect(items().map((i) => i.textContent)).toEqual(["One", "Two"]);
    expect(items()[0].className).toContain("ds-menu__item");
    expect(container.querySelector("button")!.getAttribute("aria-expanded")).toBe("true");
  });
  it("select fires onSelect and closes", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "One", onSelect: fn }]} />);
    await user.click(container.querySelector("button")!); await settle();
    await user.click(items()[0]); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });
  it("keyboard: ArrowDown opens, arrows navigate, Enter selects, skipping disabled", async () => {
    const a = vi.fn(), b = vi.fn(), c = vi.fn();
    const { container, user } = mount(() => (
      <Menu trigger="A" items={[{ label: "A", onSelect: a }, { label: "B", disabled: true, onSelect: b }, { label: "C", onSelect: c }]} />
    ));
    await user.tab();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(menu()).not.toBeNull();
    // The menu focuses its first item on a deferred timer; on a slow runner that lands after a fixed settle().
    await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(items()[2]);
    await user.keyboard("{Enter}"); await settle();
    expect(b).not.toHaveBeenCalled();
    expect(a).not.toHaveBeenCalled();
    expect(c).toHaveBeenCalledTimes(1);
    expect(container).toBeTruthy();
  });
  it("keyboard open keeps focus on the first item after the menu has painted, so Enter selects it", async () => {
    const one = vi.fn();
    const { user } = mount(() => <Menu trigger="A" items={[{ label: "One", onSelect: one }, { label: "Two" }]} />);
    await user.tab();
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
    await painted();
    expect(document.activeElement).toBe(items()[0]);
    await user.keyboard("{Enter}"); await settle();
    expect(one).toHaveBeenCalledTimes(1);
  });
  it("Escape closes and returns focus to trigger", async () => {
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "One" }]} />);
    await user.click(container.querySelector("button")!); await settle();
    await user.keyboard("{Escape}"); await settle();
    await vi.waitFor(() => expect(menu()).toBeNull());
    await vi.waitFor(() => expect(document.activeElement).toBe(container.querySelector("button")));
  });
  it("an item that opens a dialog leaves focus in the dialog instead of returning it to the trigger", async () => {
    const [open, setOpen] = createSignal(false);
    const { container, user } = mount(() => <>
      <Menu trigger="⋯" items={[{ label: "Rename", onSelect: () => setOpen(true) }]} />
      <Modal open={open()} onOpenChange={setOpen} title="Rename"><input aria-label="Name" /></Modal>
    </>);
    const trigger = container.querySelector("button")!;
    await user.click(trigger); await settle();
    await user.click(items()[0]); await settle();
    const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement;
    await vi.waitFor(() => expect(dialog().contains(document.activeElement)).toBe(true));
    await vi.waitFor(() => expect(menu()).toBeNull());
    await painted(); await painted();
    expect(dialog().contains(document.activeElement)).toBe(true);
    // The trigger's focus() is only skipped for that one restore.
    expect(Object.prototype.hasOwnProperty.call(trigger, "focus")).toBe(false);
  });
  describe("a dialog opened from an item gives focus back to the menu trigger when it closes", () => {
    const setup = () => {
      const [open, setOpen] = createSignal(false);
      const m = mount(() => <>
        <button>before</button>
        <Menu trigger="⋯" aria-label="Row actions" items={[{ label: "Rename", onSelect: () => setOpen(true) }]} />
        <Modal open={open()} onOpenChange={setOpen} title="Rename"><input aria-label="Name" /></Modal>
      </>);
      const trigger = m.container.querySelector('[aria-label="Row actions"]') as HTMLElement;
      const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
      return { ...m, trigger, dialog };
    };
    it("opened with the mouse, closed with Escape", async () => {
      const warn = vi.spyOn(console, "warn");
      const { user, trigger, dialog } = setup();
      await user.click(trigger); await settle();
      await user.click(items()[0]); await settle();
      await vi.waitFor(() => expect(dialog()?.contains(document.activeElement)).toBe(true));
      await user.keyboard("{Escape}"); await settle();
      await vi.waitFor(() => expect(dialog()).toBeNull());
      expect(document.activeElement).toBe(trigger);
      await painted();
      expect(document.activeElement).toBe(trigger);
      // Closing reads the dialog's trigger outside tracking, so Solid's dev build has nothing to warn about.
      expect(warn.mock.calls.flat().join("\n")).not.toContain("STRICT_READ_UNTRACKED");
      warn.mockRestore();
    });
    it("opened with the keyboard, closed with the close button", async () => {
      const { user, trigger, dialog } = setup();
      trigger.focus();
      await user.keyboard("{Enter}"); await settle();
      await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
      await user.keyboard("{Enter}"); await settle();
      await vi.waitFor(() => expect(dialog()?.contains(document.activeElement)).toBe(true));
      await user.click(dialog()!.querySelector(".ds-modal__close")!); await settle();
      await vi.waitFor(() => expect(dialog()).toBeNull());
      expect(document.activeElement).toBe(trigger);
    });
  });
  it("disabled item has aria-disabled and does not select", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "One", disabled: true, onSelect: fn }]} />);
    await user.click(container.querySelector("button")!); await settle();
    expect(items()[0].getAttribute("aria-disabled")).toBe("true");
    await user.click(items()[0]); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(menu()).not.toBeNull();
  });
  it("disabled menu does not open", async () => {
    const { container, user } = mount(() => <Menu trigger="A" disabled items={[{ label: "One" }]} />);
    const t = container.querySelector("button")!;
    expect(t.disabled).toBe(true);
    await user.click(t); await settle();
    expect(menu()).toBeNull();
  });
  it("danger class", async () => {
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "Del", danger: true }, { label: "Ok" }]} />);
    await user.click(container.querySelector("button")!); await settle();
    expect(items()[0].className).toContain("ds-menu__item--danger");
    expect(items()[1].className).not.toContain("danger");
  });
  it("renders icon (aria-hidden), shortcut kbd, and label parts", async () => {
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "Copy", icon: "I", shortcut: "⌘C" }, { label: "Plain" }]} />);
    await user.click(container.querySelector("button")!); await settle();
    const i = items()[0];
    expect(i.querySelector(".ds-menu__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(i.querySelector(".ds-menu__icon")!.textContent).toBe("I");
    expect(i.querySelector("kbd.ds-menu__shortcut")!.textContent).toBe("⌘C");
    expect(i.querySelector(".ds-menu__label")!.textContent).toBe("Copy");
    expect(items()[1].querySelector(".ds-menu__icon")).toBeNull();
    expect(items()[1].querySelector(".ds-menu__shortcut")).toBeNull();
  });
  it("href renders an anchor", async () => {
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "Go", href: "/x" }, { label: "No" }]} />);
    await user.click(container.querySelector("button")!); await settle();
    expect(items()[0].tagName).toBe("A");
    expect(items()[0].getAttribute("href")).toBe("/x");
    expect(items()[1].tagName).not.toBe("A");
  });
  it("renders separators and groups with labels", async () => {
    const { container, user } = mount(() => (
      <Menu trigger="A" items={[
        { label: "One" },
        { type: "separator" },
        { type: "group", label: "Group A", items: [{ label: "G1" }, { label: "G2" }] },
      ]} />
    ));
    await user.click(container.querySelector("button")!); await settle();
    const sep = document.querySelector(".ds-menu__separator")!;
    expect(sep.tagName).toBe("HR");
    const g = document.querySelector(".ds-menu__group")!;
    expect(g.getAttribute("role")).toBe("group");
    const gl = g.querySelector(".ds-menu__group-label")!;
    expect(gl.textContent).toBe("Group A");
    expect(g.getAttribute("aria-labelledby")).toBe(gl.id);
    expect(g.querySelectorAll('[role="menuitem"]').length).toBe(2);
  });
  it("non-danger item class has no stray modifiers", async () => {
    const { container, user } = mount(() => <Menu trigger="A" items={[{ label: "Ok" }]} />);
    await user.click(container.querySelector("button")!); await settle();
    expect(items()[0].className.trim()).toBe("ds-menu__item");
  });
  it("triggerShape sets the trigger's Button shape", () => {
    const { container } = mount(() => <Menu trigger="⋯" aria-label="Row actions" triggerVariant="ghost" triggerShape="circle" items={[]} />);
    expect(container.querySelector("button")!.className).toBe("ds-btn ds-btn--ghost ds-btn--md ds-btn--circle ds-menu__trigger");
  });
});
