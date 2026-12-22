import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { CommandMenu } from "../packages/core/src/components/CommandMenu";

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
  it("is closed by default; Ctrl+K and Cmd+K toggle it (preventDefault), plain k and other combos don't", async () => {
    const oc = vi.fn();
    const { settle } = mount(() => <CommandMenu items={mk()} onOpenChange={oc} />);
    expect(input()).toBeNull();
    const ev = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true, bubbles: true });
    document.dispatchEvent(ev); await settle();
    expect(ev.defaultPrevented).toBe(true);
    expect(oc).toHaveBeenLastCalledWith(true);
    expect(input()).toBeTruthy();
    press({ key: "k" }); press({ key: "j", ctrlKey: true }); await settle();
    expect(oc).toHaveBeenCalledTimes(1);
    press({ key: "K", metaKey: true }); await settle();
    expect(oc).toHaveBeenLastCalledWith(false);
    expect(oc).toHaveBeenCalledTimes(2);
    expect(input()).toBeNull();
  });
  it("custom placeholder and emptyText on an empty list; keys with nothing to run; hotkey={false} ignores Ctrl+K", async () => {
    const oc = vi.fn();
    const { user, settle } = mount(() => <CommandMenu items={[]} defaultOpen placeholder="Search" emptyText="Nothing" hotkey={false} onOpenChange={oc} />);
    await settle(); await ready();
    expect(input().placeholder).toBe("Search");
    // Named by aria-label: a placeholder is not a name.
    expect(input().getAttribute("aria-label")).toBe("Search commands");
    expect(document.querySelector(".ds-cmd__empty")!.textContent).toBe("Nothing");
    expect(document.querySelector(".ds-cmd__empty")!.getAttribute("role")).toBe("status");
    expect(input().hasAttribute("aria-activedescendant")).toBe(false);
    await user.keyboard("{Enter}{ArrowDown}"); await settle();
    press({ key: "k", ctrlKey: true }); await settle();
    expect(oc).not.toHaveBeenCalled();
    expect(input()).toBeTruthy();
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
  it("renders a combobox, a listbox, group labels once per contiguous group, shortcuts and icons; filters by label and keywords", async () => {
    const oc = vi.fn();
    const { user, settle } = mount(() => <CommandMenu items={mk()} defaultOpen onOpenChange={oc} />);
    await settle();
    expect(document.querySelector("[role=dialog]")!.getAttribute("aria-label")).toBe("Command menu");
    expect(input().placeholder).toBe("Type a command or search...");
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(input().getAttribute("aria-controls")).toBe("ds-cmd-list");
    expect(document.getElementById("ds-cmd-list")!.getAttribute("role")).toBe("listbox");
    expect(names()).toEqual(["New file", "Open file", "Toggle theme", "Loose"]);
    expect(items().map((i) => i.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false"]);
    expect(input().getAttribute("aria-activedescendant")).toBe("ds-cmd-new");
    expect(Array.from(document.querySelectorAll(".ds-menu__group-label")).map((g) => g.textContent)).toEqual(["File", "View"]);
    expect(document.querySelector(".ds-menu__shortcut")!.textContent).toBe("N");
    expect(document.querySelectorAll(".ds-menu__shortcut").length).toBe(1);
    expect(document.querySelector(".ds-menu__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(document.querySelectorAll(".ds-menu__icon").length).toBe(1);
    // Case-insensitive, trimmed, on label and keywords.
    await ready();
    await user.type(input(), "  FILE "); await settle();
    expect(names()).toEqual(["New file", "Open file"]);
    await user.clear(input()); await user.type(input(), "browse"); await settle();
    expect(names()).toEqual(["Open file"]);
    // Nothing matches: the default empty text, and Enter runs nothing.
    await user.clear(input()); await user.type(input(), "zzz{Enter}"); await settle();
    expect(document.querySelector(".ds-cmd__empty")!.textContent).toBe("No results found.");
    expect(oc).not.toHaveBeenCalled();
    expect(document.querySelector("[role=dialog]")).toBeTruthy();
  });
  it("arrow keys move the active item with wrap-around and scroll it into view; pointer move and typing set it", async () => {
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    const n = vi.fn();
    const [list, setList] = createSignal(mk({ n }));
    const { user, settle } = mount(() => <CommandMenu items={list()} defaultOpen />);
    await settle(); await ready();
    const active =() => items().findIndex((i) => i.hasAttribute("data-active"));
    spy.mockClear();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(active()).toBe(1);
    expect(items()[1].getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowUp}{ArrowUp}"); await settle();
    expect(active()).toBe(3);
    // Focus stays in the input, so the menu scrolls the active option itself.
    expect(spy.mock.contexts.at(-1)).toBe(items()[3]);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(active()).toBe(0);
    // Up from the first wraps to the last (a Down would give 1).
    await user.keyboard("{ArrowUp}"); await settle();
    expect(active()).toBe(3);
    // Shrinking the list under the active index clamps it to the last drawn item instead of leaving no active option.
    setList([{ id: "only", label: "Only" }]); await settle();
    expect(names()).toEqual(["Only"]);
    expect(items()[0].hasAttribute("data-active")).toBe(true);
    expect(input().getAttribute("aria-activedescendant")).toBe("ds-cmd-only");
    setList(mk({ n })); await settle();
    spy.mockRestore();
    items()[2].dispatchEvent(new PointerEvent("pointermove", { bubbles: true })); await settle();
    expect(active()).toBe(2);
    // Typing resets it to the first result.
    await user.type(input(), "file"); await settle();
    expect(active()).toBe(0);
    // No onOpenChange here: running a command still closes the menu and calls its onSelect.
    await user.keyboard("{Enter}"); await settle();
    expect(n).toHaveBeenCalledTimes(1);
    expect(input()).toBeNull();
  });
  it("Enter, a click and Escape close it, onOpenChange(false) before onSelect; reopening resets query and active item", async () => {
    const log: string[] = [];
    const oc = vi.fn((v: boolean) => { log.push(`open ${v}`); });
    const { user, settle } = mount(() => (
      <CommandMenu items={mk({ o: () => log.push("open file"), t: () => log.push("theme") })} defaultOpen onOpenChange={oc} />
    ));
    await settle(); await ready();
    await user.type(input(), "file"); await settle();
    await user.keyboard("{ArrowDown}{Enter}"); await settle();
    expect(log).toEqual(["open false", "open file"]);
    expect(input()).toBeNull();
    press({ key: "k", ctrlKey: true }); await settle();
    expect(input().value).toBe("");
    expect(items().length).toBe(4);
    expect(items()[0].hasAttribute("data-active")).toBe(true);
    await user.click(items()[2]); await settle();
    expect(log.slice(2)).toEqual(["open true", "open false", "theme"]);
    expect(input()).toBeNull();
    // An item without onSelect still closes the menu.
    press({ key: "k", ctrlKey: true }); await settle();
    await user.click(items()[3]); await settle();
    expect(input()).toBeNull();
    press({ key: "k", ctrlKey: true }); await settle(); await ready();
    await user.keyboard("{Escape}"); await settle();
    expect(input()).toBeNull();
    expect(log.slice(5)).toEqual(["open true", "open false", "open true", "open false"]);
  });

  it.each([
    ["non-array items", { items: "nope" as never }, [], "Type a command or search...", "No results found.", [], 0],
    ["null items", { items: null as never }, [], "Type a command or search...", "No results found.", [], 0],
    ["non-object and blank entries", { items: [null, "x", 42, { label: "No id" }, { id: "noid-label" }, { id: "", label: "Blank id" }, { id: "blank", label: "   " }, { id: "num", label: 42 }, { id: "ok", label: "Kept" }] as never }, ["Kept"], "Type a command or search...", "No results found.", [], 0],
    ["duplicate ids keep the first", { items: [{ id: "a", label: "First" }, { id: "a", label: "Second" }] }, ["First"], "Type a command or search...", "No results found.", [], 0],
    ["numeric id draws its string id", { items: [{ id: 7, label: "Seven" }] as never }, ["Seven"], "Type a command or search...", "No results found.", [], 0],
    ["blank group and shortcut draw nothing, numeric keywords match nothing", { items: [{ id: "a", label: "Alpha", group: "   ", shortcut: "  ", keywords: 42 }] as never }, ["Alpha"], "Type a command or search...", "No results found.", [], 0],
    ["blank placeholder and empty text read as the defaults", { items: [], placeholder: "   ", emptyText: "" }, [], "Type a command or search...", "No results found.", [], 0],
    ["non-string placeholder and empty text read as the defaults", { items: [], placeholder: 42, emptyText: null } as never, [], "Type a command or search...", "No results found.", [], 0],
  ] as const)("degenerate %s: only usable items draw, texts fall back", async (_name, props, expectedNames, placeholder, emptyText, groups, shortcutCount) => {
    const { user, settle } = mount(() => <CommandMenu defaultOpen hotkey={false} {...props} />);
    await settle();
    expect(input().placeholder).toBe(placeholder);
    expect(names()).toEqual(expectedNames);
    expect(Array.from(document.querySelectorAll(".ds-menu__group-label")).map((g) => g.textContent)).toEqual(groups);
    expect(document.querySelectorAll(".ds-menu__shortcut").length).toBe(shortcutCount);
    if (!expectedNames.length) expect(document.querySelector(".ds-cmd__empty")!.textContent).toBe(emptyText);
    // A non-function onSelect closes instead of throwing.
    if (expectedNames.length) {
      await user.click(items()[0]); await settle();
      expect(input()).toBeNull();
    }
  });
  it("a non-function onSelect closes the menu instead of throwing", async () => {
    const { user, settle } = mount(() => <CommandMenu defaultOpen hotkey={false} items={[{ id: "a", label: "Alpha", onSelect: "run" as never }]} />);
    await settle();
    await user.click(items()[0]); await settle();
    expect(input()).toBeNull();
  });
  it("panel and items give up width first: long labels break, shortcuts and icons stay inside", async () => {
    useStyles("packages/core/src/components/Menu.css", "packages/core/src/components/CommandMenu.css");
    const { settle } = mount(() => <CommandMenu defaultOpen hotkey={false} items={[{ id: "a", label: "averylongunbreakablelabel", shortcut: "Ctrl+Shift+P" }]} />);
    await settle();
    const panel = getComputedStyle(document.querySelector(".ds-cmd")!);
    expect([panel.boxSizing, panel.maxWidth]).toEqual(["border-box", "min(560px, 100%)"]);
    const label = getComputedStyle(items()[0].querySelector(".ds-menu__label")!);
    expect([label.minWidth, label.overflowWrap]).toEqual(["0px", "anywhere"]);
    const shortcut = getComputedStyle(document.querySelector(".ds-menu__shortcut")!);
    expect([shortcut.flexShrink, shortcut.whiteSpace]).toEqual(["0", "nowrap"]);
  });
});
