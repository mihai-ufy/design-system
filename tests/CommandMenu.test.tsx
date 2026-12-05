import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { CommandMenu } from "../src/components/CommandMenu";

const mk = (over: Partial<Record<string, any>> = {}) => [
  { id: "new", label: "New file", group: "File", shortcut: "N", onSelect: over.n },
  { id: "open", label: "Open file", group: "File", keywords: "browse", onSelect: over.o },
  { id: "theme", label: "Toggle theme", group: "View", icon: <i data-icon>*</i>, onSelect: over.t },
  { id: "x", label: "Loose" },
];
const input = () => document.querySelector<HTMLInputElement>("input[role=combobox]")!;
const items = () => Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));
const names = () => items().map((i) => i.querySelector(".ds-menu__label")!.textContent);
// The dialog's focus trap moves focus into the search input after paint; keys sent before that go nowhere.
const ready = () => vi.waitFor(() => expect(document.activeElement).toBe(input()));
const press = (init: KeyboardEventInit) => document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));

describe("CommandMenu", () => {
  it("is closed by default and renders nothing", () => {
    mount(() => <CommandMenu items={mk()} />);
    expect(input()).toBeNull();
  });
  it("renders a dialog with combobox input and listbox when defaultOpen", async () => {
    const { settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle();
    expect(document.querySelector("[role=dialog]")!.getAttribute("aria-label")).toBe("Command menu");
    expect(input().placeholder).toBe("Type a command or search...");
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(input().getAttribute("aria-controls")).toBe("ds-cmd-list");
    expect(document.getElementById("ds-cmd-list")!.getAttribute("role")).toBe("listbox");
    expect(names()).toEqual(["New file", "Open file", "Toggle theme", "Loose"]);
    expect(items().map((i) => i.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false"]);
    expect(input().getAttribute("aria-activedescendant")).toBe("ds-cmd-new");
  });
  it("custom placeholder", async () => {
    const { settle } = mount(() => <CommandMenu items={mk()} defaultOpen placeholder="Search" />);
    await settle();
    expect(input().placeholder).toBe("Search");
  });
  it("renders group labels once per contiguous group, shortcuts and icons", async () => {
    const { settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle();
    expect(Array.from(document.querySelectorAll(".ds-menu__group-label")).map((g) => g.textContent)).toEqual(["File", "View"]);
    expect(document.querySelector(".ds-menu__shortcut")!.textContent).toBe("N");
    expect(document.querySelectorAll(".ds-menu__shortcut").length).toBe(1);
    expect(document.querySelector(".ds-menu__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(document.querySelectorAll(".ds-menu__icon").length).toBe(1);
  });
  it("filters by label and keywords, case-insensitively, trimming", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle(); await ready();
    await user.type(input(), "  FILE "); await settle();
    expect(names()).toEqual(["New file", "Open file"]);
    await user.clear(input()); await user.type(input(), "browse"); await settle();
    expect(names()).toEqual(["Open file"]);
  });
  it("shows empty text and no activedescendant when nothing matches", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen emptyText="Nothing" />);
    await settle(); await ready();
    await user.type(input(), "zzz"); await settle();
    expect(document.querySelector(".ds-cmd__empty")!.textContent).toBe("Nothing");
    expect(document.querySelector(".ds-cmd__empty")!.getAttribute("role")).toBe("status");
    expect(input().hasAttribute("aria-activedescendant")).toBe(false);
    await user.keyboard("{Enter}{ArrowDown}"); await settle();
  });
  it("default empty text", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle(); await ready();
    await user.type(input(), "zzz"); await settle();
    expect(document.querySelector(".ds-cmd__empty")!.textContent).toBe("No results found.");
  });
  it("arrow keys move active with wrap-around", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle(); await ready();
    const active = () => items().findIndex((i) => i.hasAttribute("data-active"));
    await user.keyboard("{ArrowDown}"); await settle();
    expect(active()).toBe(1);
    expect(items()[1].getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowUp}{ArrowUp}"); await settle();
    expect(active()).toBe(3);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(active()).toBe(0);
  });
  it("scrolls the active item into view (focus stays in the input)", async () => {
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle(); await ready();
    spy.mockClear();
    await user.keyboard("{ArrowUp}"); await settle();
    expect(spy.mock.contexts.at(-1)).toBe(items()[3]);
    spy.mockRestore();
  });
  it("Enter runs active item, closes, and fires onOpenChange(false)", async () => {
    const o = vi.fn(); const oc = vi.fn();
    const { user, settle } = mount(() => <CommandMenu items={mk({ o })} defaultOpen onOpenChange={oc} />);
    await settle(); await ready();
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(o).toHaveBeenCalledTimes(1);
    expect(oc).toHaveBeenCalledWith(false);
    expect(input()).toBeNull();
  });
  it("clicking an item runs it", async () => {
    const t = vi.fn();
    const { user, settle } = mount(() => <CommandMenu items={mk({ t })} defaultOpen />);
    await settle();
    await user.click(items()[2]); await settle();
    expect(t).toHaveBeenCalledTimes(1);
    expect(input()).toBeNull();
  });
  it("items without onSelect still close the menu without error", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle();
    await user.click(items()[3]); await settle();
    expect(input()).toBeNull();
  });
  it("Enter with no results does nothing", async () => {
    const oc = vi.fn();
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen onOpenChange={oc} />);
    await settle(); await ready();
    await user.type(input(), "zzz{Enter}"); await settle();
    expect(oc).not.toHaveBeenCalled();
    expect(document.querySelector("[role=dialog]")).toBeTruthy();
  });
  it("pointer move changes active item", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle();
    items()[2].dispatchEvent(new PointerEvent("pointermove", { bubbles: true })); await settle();
    expect(items()[2].hasAttribute("data-active")).toBe(true);
    expect(items()[0].hasAttribute("data-active")).toBe(false);
  });
  it("typing resets active to the first result", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle(); await ready();
    await user.keyboard("{ArrowDown}{ArrowDown}"); await settle(); await ready();
    await user.type(input(), "file"); await settle();
    expect(items()[0].hasAttribute("data-active")).toBe(true);
  });
  it("Escape closes and calls onOpenChange(false)", async () => {
    const oc = vi.fn();
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen onOpenChange={oc} />);
    await settle(); await ready();
    await user.keyboard("{Escape}"); await settle();
    expect(oc).toHaveBeenCalledWith(false);
    expect(input()).toBeNull();
  });
  it("Ctrl+K and Cmd+K toggle the menu", async () => {
    const oc = vi.fn();
    const { settle } = mount(() => <CommandMenu items={mk()} onOpenChange={oc} />);
    press({ key: "k", ctrlKey: true }); await settle();
    expect(oc).toHaveBeenLastCalledWith(true);
    expect(input()).toBeTruthy();
    press({ key: "K", metaKey: true }); await settle();
    expect(oc).toHaveBeenLastCalledWith(false);
    expect(input()).toBeNull();
  });
  it("hotkey preventDefault; plain k and other combos are ignored", async () => {
    const oc = vi.fn();
    const { settle } = mount(() => <CommandMenu items={mk()} onOpenChange={oc} />);
    const ev = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true, bubbles: true });
    document.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    press({ key: "k", ctrlKey: true }); await settle();
    press({ key: "k" }); press({ key: "j", ctrlKey: true }); await settle();
    expect(oc).toHaveBeenCalledTimes(2);
  });
  it("hotkey={false} disables the shortcut", async () => {
    const oc = vi.fn();
    const { settle } = mount(() => <CommandMenu items={mk()} onOpenChange={oc} hotkey={false} />);
    press({ key: "k", ctrlKey: true }); await settle();
    expect(oc).not.toHaveBeenCalled();
    expect(input()).toBeNull();
  });
  it("is controlled via open prop", async () => {
    const [o, setO] = createSignal(false);
    const oc = vi.fn();
    const { settle } = mount(() => <CommandMenu items={mk()} open={o()} onOpenChange={oc} />);
    expect(input()).toBeNull();
    setO(true); await settle();
    expect(input()).toBeTruthy();
    press({ key: "k", ctrlKey: true }); await settle();
    expect(oc).toHaveBeenCalledWith(false);
    expect(input()).toBeTruthy(); // parent didn't accept
    setO(false); await settle();
    expect(input()).toBeNull();
  });
  it("resets the query when reopened", async () => {
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen />);
    await settle(); await ready();
    await user.type(input(), "file"); await settle(); await ready();
    await user.keyboard("{Escape}"); await settle();
    press({ key: "k", ctrlKey: true }); await settle();
    expect(input().value).toBe("");
    expect(items().length).toBe(4);
  });
  it("names its search field (a placeholder is not a name)", async () => {
    const { settle } = mount(() => <CommandMenu items={[]} defaultOpen />);
    await settle();
    expect(document.querySelector(".ds-cmd__input")!.getAttribute("aria-label")).toBe("Search commands");
  });
});
