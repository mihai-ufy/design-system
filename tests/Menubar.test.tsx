import { describe, it, expect, vi } from "vitest";
import { flush } from "solid-js";
import { mount, settle } from "./helpers";
import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarCheckboxItem,
  MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarLabel,
} from "../src/components/Menubar";

function Demo(p: { onNew?: () => void; onCheck?: (c: boolean) => void; onRadio?: (v: string) => void }) {
  return (
    <Menubar aria-label="App" class="extra">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarLabel>Actions</MenubarLabel>
          <MenubarItem onSelect={p.onNew}>New <MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
          <MenubarItem disabled>Print</MenubarItem>
          <MenubarSeparator />
          <MenubarCheckboxItem onChange={p.onCheck}>Bookmarks</MenubarCheckboxItem>
          <MenubarRadioGroup defaultValue="a" onChange={p.onRadio}>
            <MenubarRadioItem value="a">Alpha</MenubarRadioItem>
            <MenubarRadioItem value="b">Beta</MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent><MenubarItem>Email</MenubarItem></MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
const q = (s: string) => document.body.querySelector(s) as HTMLElement | null;

describe("Menubar", () => {
  it("renders role=menubar with label and merged class", () => {
    const { container } = mount(() => <Demo />);
    const bar = container.querySelector(".ds-menubar")!;
    expect(bar.getAttribute("role")).toBe("menubar");
    expect(bar.getAttribute("aria-label")).toBe("App");
    expect(bar.classList.contains("extra")).toBe(true);
  });
  it("triggers are menuitems with aria-haspopup, closed by default", () => {
    const { container } = mount(() => <Demo />);
    const t = container.querySelectorAll(".ds-menubar__trigger");
    expect(t.length).toBe(2);
    expect(t[0].getAttribute("aria-haspopup")).toBe("true");
    expect(t[0].getAttribute("aria-expanded")).toBe("false");
    expect(q("[role=menu]")).toBeNull();
  });
  it("opens on click and shows items, shortcut, separator", async () => {
    const { container, user } = mount(() => <Demo />);
    await user.click(container.querySelector(".ds-menubar__trigger")!);
    await settle();
    expect(q("[role=menu]")).not.toBeNull();
    expect(document.body.querySelectorAll("[role=menuitem]").length).toBeGreaterThan(1);
    expect(q(".ds-menu__shortcut")!.textContent).toBe("Ctrl+N");
    expect(q(".ds-menu__separator")).not.toBeNull();
    expect(container.querySelector(".ds-menubar__trigger")!.getAttribute("aria-expanded")).toBe("true");
  });
  it("selecting an item calls onSelect and closes", async () => {
    const onNew = vi.fn();
    const { container, user } = mount(() => <Demo onNew={onNew} />);
    await user.click(container.querySelector(".ds-menubar__trigger")!);
    await settle();
    await user.click(document.body.querySelector(".ds-menubar__content .ds-menu__item")!);
    await settle();
    expect(onNew).toHaveBeenCalledTimes(1);
    expect(q("[role=menu]")).toBeNull();
  });
  it("disabled item has aria-disabled", async () => {
    const { container, user } = mount(() => <Demo />);
    await user.click(container.querySelector(".ds-menubar__trigger")!);
    await settle();
    const print = [...document.body.querySelectorAll("[role=menuitem]")].find((e) => e.textContent === "Print")!;
    expect(print.getAttribute("aria-disabled")).toBe("true");
  });
  it("checkbox item toggles aria-checked and calls onChange", async () => {
    const onCheck = vi.fn();
    const { container, user } = mount(() => <Demo onCheck={onCheck} />);
    await user.click(container.querySelector(".ds-menubar__trigger")!);
    await settle();
    const cb = q("[role=menuitemcheckbox]")!;
    expect(cb.getAttribute("aria-checked")).toBe("false");
    await user.click(cb);
    await settle();
    expect(onCheck).toHaveBeenCalledWith(true);
  });
  it("radio items reflect default and call onChange", async () => {
    const onRadio = vi.fn();
    const { container, user } = mount(() => <Demo onRadio={onRadio} />);
    await user.click(container.querySelector(".ds-menubar__trigger")!);
    await settle();
    const radios = document.body.querySelectorAll("[role=menuitemradio]");
    expect(radios[0].getAttribute("aria-checked")).toBe("true");
    expect(radios[1].getAttribute("aria-checked")).toBe("false");
    await user.click(radios[1]);
    await settle();
    expect(onRadio).toHaveBeenCalledWith("b");
  });
  it("keyboard: ArrowDown opens, ArrowRight moves to next menu, Escape closes", async () => {
    const { container, user } = mount(() => <Demo />);
    const t = container.querySelectorAll<HTMLElement>(".ds-menubar__trigger");
    t[0].focus();
    await user.keyboard("{ArrowDown}");
    await settle();
    expect(q("[role=menu]")).not.toBeNull();
    await vi.waitFor(() => expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true));
    await user.keyboard("{ArrowRight}");
    await settle();
    // The Edit menu is open, with focus on its first item.
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("Undo"));
    expect(t[1].getAttribute("aria-expanded")).toBe("true");
    expect(document.body.querySelectorAll("[role=menu]").length).toBe(1);
    await user.keyboard("{Escape}");
    await settle();
    expect(q("[role=menu]")).toBeNull();
  });
  it("sub menu opens with ArrowRight on sub trigger", async () => {
    const { container, user } = mount(() => <Demo />);
    await user.click(container.querySelector(".ds-menubar__trigger")!);
    await settle();
    // The menu takes focus on a deferred timer; focusing the sub trigger before that loses focus to it.
    await vi.waitFor(() => expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true));
    const sub = q(".ds-menubar__sub-trigger")!;
    expect(sub.getAttribute("aria-haspopup")).toBe("true");
    sub.focus();
    await user.keyboard("{ArrowRight}");
    await settle();
    expect(sub.getAttribute("aria-expanded")).toBe("true");
    expect(document.body.querySelectorAll("[role=menu]").length).toBe(2);
  });
  // A pointer moving onto another trigger switches menus on pointerenter, before the pointermove or press that follows
  // it, with nothing run on a timer in between. The menu that had focus is removed; the next one used to take focus
  // only on a timer, so focus sat on <body> in between (Bombadil: components/menubar, after End in a menu).
  it("hovering another trigger with a menu open moves focus into its menu at once, never through <body>", async () => {
    const { container, user } = mount(() => <Demo />);
    const t = container.querySelectorAll<HTMLElement>(".ds-menubar__trigger");
    t[0].focus();
    await user.keyboard("{ArrowDown}");
    await settle();
    await vi.waitFor(() => expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true));
    t[1].dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    flush(); await Promise.resolve(); await Promise.resolve();
    expect(t[1].getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).not.toBe(document.body);
    expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true);
  });
});
