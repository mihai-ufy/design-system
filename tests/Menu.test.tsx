import { it, expect, vi } from "vitest";
import { mount, settle, painted } from "./helpers";
import { createSignal } from "solid-js";
import { Menu, type MenuProps } from "../src/components/Menu";
import { Modal } from "../src/components/Modal";

type User = ReturnType<typeof mount>["user"];
const menu = () => document.querySelector('[role="menu"]') as HTMLElement | null;
const items = () => Array.from(document.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
const item = (label: string) => {
  const found = items().find((i) => i.querySelector(".ds-menu__label")!.textContent === label);
  if (!found) throw new Error(`no item labelled ${label}`);
  return found;
};
const attrs = (el: Element) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));
/** Tag, attributes and children (or text) of an element; ids and the floating style are checked separately. */
const tree = (el: Element): unknown => [
  el.tagName.toLowerCase(),
  Object.fromEntries(Object.entries(attrs(el)).filter(([name]) => !["id", "aria-labelledby", "style"].includes(name))),
  el.children.length ? [...el.children].map(tree) : el.textContent,
];
const menuItem = (extra: Record<string, string>, ...children: unknown[]) =>
  ["div", { class: "ds-menu__item", role: "menuitem", tabindex: "-1", "data-menu-item": "", ...extra }, children];
const label = (text: string) => ["span", { class: "ds-menu__label" }, text];
const triggerClass = (variant: string, size: string, shape: string) => `ds-btn ds-btn--${variant} ds-btn--${size} ds-btn--${shape} ds-menu__trigger`;

it.each<[Partial<MenuProps>, Record<string, string>]>([
  [{ "aria-label": "More" }, { class: triggerClass("secondary", "md", "square"), "aria-label": "More" }],
  [{ triggerVariant: "ghost", triggerSize: "sm" }, { class: triggerClass("ghost", "sm", "square") }],
  [{ triggerVariant: "ghost", triggerShape: "circle", "aria-label": "Row actions" }, { class: triggerClass("ghost", "md", "circle"), "aria-label": "Row actions" }],
  // triggerClass replaces every trigger class, ds-menu__trigger included, whatever triggerVariant says.
  [{ triggerClass: "x", triggerVariant: "ghost" }, { class: "x" }],
  [{ disabled: true }, { class: triggerClass("secondary", "md", "square"), disabled: "" }],
])("trigger %j: a closed menu button with these attributes; a click opens it unless disabled", async (props, expected) => {
  const { container, user } = mount(() => <Menu trigger="Actions" items={[{ label: "One" }]} {...props} />);
  const t = container.querySelector("button")!;
  expect(attrs(t)).toEqual({ type: "button", id: expect.stringMatching(/^ds-menu-.+-trigger$/), "aria-haspopup": "true", "aria-expanded": "false", ...expected });
  expect([t.textContent, menu()]).toEqual(["Actions", null]);
  await user.click(t); await settle();
  expect(!!menu()).toBe(!props.disabled);
});

it("a click opens a portaled menu labelled by its trigger, with every kind of entry; an item press selects and closes it, a disabled item does nothing; the trigger, an outside press and Escape close it", async () => {
  const [copy, archived] = [vi.fn(), vi.fn()];
  const { container, user } = mount(() => <>
    <button>outside</button>
    <Menu trigger="Actions" aria-label="More" items={[
      { label: "Copy", icon: "I", shortcut: "⌘C", onSelect: copy },
      { label: "Docs", href: "/docs" },
      { type: "separator" },
      { type: "group", label: "Group A", items: [{ label: "Plain" }, { label: "Archived", disabled: true, onSelect: archived }] },
      { label: "Delete", danger: true },
    ]} />
  </>);
  const [outside, trigger] = container.querySelectorAll("button");
  await user.click(trigger); await settle();
  expect(tree(menu()!)).toEqual(["div", { role: "menu", tabindex: "-1", "data-expanded": "", dir: "ltr", class: "ds-menu" }, [
    menuItem({}, ["span", { class: "ds-menu__icon", "aria-hidden": "true" }, "I"], label("Copy"), ["kbd", { class: "ds-menu__shortcut" }, "⌘C"]),
    ["a", { href: "/docs", class: "ds-menu__item", role: "menuitem", tabindex: "-1", "data-menu-item": "" }, [label("Docs")]],
    ["hr", { class: "ds-menu__separator" }, ""],
    ["div", { role: "group", class: "ds-menu__group" }, [
      ["div", { class: "ds-menu__group-label" }, "Group A"],
      menuItem({}, label("Plain")),
      menuItem({ "aria-disabled": "true", "data-disabled": "" }, label("Archived")),
    ]],
    menuItem({ class: "ds-menu__item ds-menu__item--danger" }, label("Delete")),
  ]]);
  const group = menu()!.querySelector('[role="group"]')!;
  expect([group.getAttribute("aria-labelledby"), menu()!.getAttribute("aria-labelledby")]).toEqual([group.firstElementChild!.id, trigger.id]);
  expect([trigger.getAttribute("aria-expanded"), trigger.getAttribute("data-expanded"), trigger.getAttribute("aria-controls"), container.contains(menu())]).toEqual(["true", "", menu()!.id, false]);

  await user.click(item("Archived")); await settle();
  expect([archived.mock.calls.length, !!menu()]).toEqual([0, true]);
  await user.click(trigger); await settle();
  expect([menu(), trigger.getAttribute("aria-expanded"), trigger.hasAttribute("data-expanded"), trigger.hasAttribute("aria-controls")]).toEqual([null, "false", false, false]);

  await user.click(trigger); await settle();
  await user.click(item("Copy")); await settle();
  expect([copy.mock.calls.length, menu()]).toEqual([1, null]);
  // Without onSelect
  await user.click(trigger); await settle();
  await user.click(item("Plain")); await settle();
  expect(menu()).toBeNull();

  await user.click(trigger); await settle();
  await user.click(outside); await settle();
  expect(menu()).toBeNull();
  await user.click(trigger); await settle();
  await user.keyboard("{Escape}"); await settle();
  await vi.waitFor(() => expect(menu()).toBeNull());
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger));
  expect(copy).toHaveBeenCalledTimes(1);
});

it("keyboard: Enter, Space or ArrowDown on the trigger open at the first item, ArrowUp at the last; the arrows wrap and skip disabled items, Home/End jump, typing jumps to the next match, Tab stays; Enter or Space select, and selecting or Escape returns focus to the trigger", async () => {
  const [apple, banana, cherry] = [vi.fn(), vi.fn(), vi.fn()];
  const { container, user } = mount(() => <Menu trigger="Fruit" items={[
    { label: "Apple", onSelect: apple }, { label: "Banana", disabled: true, onSelect: banana }, { label: "Blueberry" }, { label: "Cherry", onSelect: cherry }, { label: "Cranberry" },
  ]} />);
  const trigger = container.querySelector("button")!;
  const focused = () => document.activeElement?.textContent;
  const press = async (...keys: string[]) => {
    const path = [];
    for (const key of keys) { await user.keyboard(key); await settle(); path.push(focused()); }
    return path;
  };
  await user.tab();
  expect(document.activeElement).toBe(trigger);
  await press("{ArrowDown}");
  // The menu focuses its first item on a deferred timer; on a slow runner that lands after a fixed settle().
  await vi.waitFor(() => expect(focused()).toBe("Apple"));
  // It keeps focus there once the menu has painted, so Enter selects it.
  await painted();
  expect([focused(), document.activeElement!.hasAttribute("data-highlighted")]).toEqual(["Apple", true]);
  await press("{Enter}");
  expect([apple.mock.calls.length, menu()]).toEqual([1, null]);
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger));

  await press("{ArrowUp}");
  await vi.waitFor(() => expect(focused()).toBe("Cranberry"));
  expect(await press("{ArrowDown}", "{ArrowDown}", "{ArrowUp}", "{ArrowUp}", "{Home}", "{End}", "c", "r", "{Tab}"))
    .toEqual(["Apple", "Blueberry", "Apple", "Cranberry", "Apple", "Cranberry", "Cherry", "Cranberry", "Cranberry"]);
  expect(!!menu()).toBe(true);
  await press("{Escape}");
  await vi.waitFor(() => expect(menu()).toBeNull());
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger));

  await press("{Enter}");
  await vi.waitFor(() => expect(focused()).toBe("Apple"));
  // "b" skips the disabled Banana.
  expect(await press("b", "{ArrowDown}")).toEqual(["Blueberry", "Cherry"]);
  await press(" ");
  expect([cherry.mock.calls.length, menu()]).toEqual([1, null]);
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger));

  // Without onSelect
  await press(" ");
  await vi.waitFor(() => expect(focused()).toBe("Apple"));
  await press("{ArrowDown}", "{Enter}");
  expect([menu(), apple.mock.calls.length, banana.mock.calls.length, cherry.mock.calls.length]).toEqual([null, 1, 0, 1]);
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger));
});

it.each<[string, (user: User, trigger: HTMLElement) => Promise<void>, (user: User, dialog: HTMLElement) => Promise<void>]>([
  ["opened with the mouse, closed with Escape", async (user, trigger) => {
    await user.click(trigger); await settle();
    await user.click(items()[0]); await settle();
  }, async (user) => { await user.keyboard("{Escape}"); await settle(); }],
  ["opened with the keyboard, closed with the close button", async (user, trigger) => {
    trigger.focus();
    await user.keyboard("{Enter}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
    await user.keyboard("{Enter}"); await settle();
  }, async (user, dialog) => { await user.click(dialog.querySelector(".ds-modal__close")!); await settle(); }],
])("an item that opens a dialog leaves focus in the dialog, which gives it back to the menu trigger when it closes (%s)", async (_, open, close) => {
  const warn = vi.spyOn(console, "warn");
  const [isOpen, setOpen] = createSignal(false);
  const { container, user } = mount(() => <>
    <button>before</button>
    <Menu trigger="⋯" aria-label="Row actions" items={[{ label: "Rename", onSelect: () => setOpen(true) }]} />
    <Modal open={isOpen()} onOpenChange={setOpen} title="Rename"><input aria-label="Name" /></Modal>
  </>);
  const trigger = container.querySelector('[aria-label="Row actions"]') as HTMLElement;
  const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
  await open(user, trigger);
  await vi.waitFor(() => expect(dialog()?.contains(document.activeElement)).toBe(true));
  await vi.waitFor(() => expect(menu()).toBeNull());
  // The menu's own focus restore, which runs after it closes, doesn't pull focus out of the dialog.
  await painted(); await painted();
  expect(dialog()!.contains(document.activeElement)).toBe(true);
  await close(user, dialog()!);
  await vi.waitFor(() => expect(dialog()).toBeNull());
  expect(document.activeElement).toBe(trigger);
  await painted();
  expect(document.activeElement).toBe(trigger);
  // Closing reads the dialog's trigger outside tracking, so Solid's dev build has nothing to warn about.
  expect(warn.mock.calls.flat().join("\n")).not.toContain("STRICT_READ_UNTRACKED");
  warn.mockRestore();
});
