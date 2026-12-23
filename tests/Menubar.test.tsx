import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { mount, settle } from "./helpers";
import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarCheckboxItem,
  MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarLabel,
  type MenubarProps,
} from "../packages/core/src/components/Menubar";

type DemoProps = Pick<MenubarProps, "loop" | "value" | "defaultValue" | "onValueChange"> & {
  onNew?: () => void; onCheck?: (c: boolean) => void; onRadio?: (v: string) => void; onSub?: (open: boolean) => void;
};
function Demo(p: DemoProps) {
  return (
    <Menubar aria-label="App" class="extra" loop={p.loop} value={p.value} defaultValue={p.defaultValue} onValueChange={p.onValueChange}>
      <MenubarMenu value="file">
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
          <MenubarSub onOpenChange={p.onSub}>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent><MenubarItem>Email</MenubarItem><MenubarItem>Link</MenubarItem></MenubarSubContent>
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
const menus = () => [...document.querySelectorAll<HTMLElement>("[role=menu]")];
const triggers = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>(".ds-menubar__trigger")];
const item = (text: string) => [...document.querySelectorAll<HTMLElement>("[data-menu-item]")].find((e) => e.textContent === text)!;
const active = () => document.activeElement?.textContent;

describe("Menubar", () => {
  it("renders a named menubar of menuitem triggers with one tab stop; a click opens a menu named by its trigger, focused, with label, shortcut, separator and a disabled item that can't be selected; selecting calls onSelect (or not), closes and refocuses the trigger; a second click closes; hovering another trigger with a menu open switches menus", async () => {
    const onNew = vi.fn();
    const { container, user } = mount(() => <Demo onNew={onNew} />);
    const bar = container.firstElementChild as HTMLElement;
    expect(bar.className).toBe("ds-menubar extra");
    expect(bar.getAttribute("role")).toBe("menubar");
    expect(bar.getAttribute("aria-label")).toBe("App");
    expect(bar.getAttribute("dir")).toBe("ltr");
    const t = triggers(container);
    expect(t.map((x) => [x.textContent, x.getAttribute("role"), x.getAttribute("aria-haspopup"), x.getAttribute("aria-expanded"), x.tabIndex])).toEqual([
      ["File", "menuitem", "true", "false", 0],
      ["Edit", "menuitem", "true", "false", -1],
    ]);
    expect(q("[role=menu]")).toBeNull();
    await user.click(t[0]); await settle();
    const m = menus()[0];
    expect(menus()).toHaveLength(1);
    expect(m.className).toBe("ds-menu ds-menubar__content");
    expect(m.getAttribute("aria-labelledby")).toBe(t[0].id);
    expect(t[0].getAttribute("aria-controls")).toBe(m.id);
    expect(t[0].getAttribute("aria-expanded")).toBe("true");
    expect(t[0].getAttribute("data-expanded")).toBe("");
    await vi.waitFor(() => expect(document.activeElement).toBe(m));
    expect([...m.querySelectorAll("[role=menuitem]")].map((e) => e.textContent)).toEqual(["New Ctrl+N", "Print", "Share"]);
    expect(q(".ds-menu__group-label")!.textContent).toBe("Actions");
    expect(q(".ds-menu__shortcut")!.outerHTML).toBe('<kbd class="ds-menu__shortcut ds-menubar__shortcut">Ctrl+N</kbd>');
    expect(q(".ds-menu__separator")!.tagName).toBe("HR");
    expect(item("Print").getAttribute("aria-disabled")).toBe("true");
    expect(item("Print").getAttribute("data-disabled")).toBe("");
    await user.click(item("Print")); await settle();
    expect(menus()).toHaveLength(1);
    await user.click(item("New Ctrl+N")); await settle();
    expect(onNew).toHaveBeenCalledTimes(1);
    expect(q("[role=menu]")).toBeNull();
    expect(t[0].getAttribute("aria-expanded")).toBe("false");
    expect(t[0].hasAttribute("aria-controls")).toBe(false);
    expect(document.activeElement).toBe(t[0]);
    await user.click(t[0]); await settle();
    expect(menus()).toHaveLength(1);
    await user.click(t[0]); await settle();
    expect(q("[role=menu]")).toBeNull();
    // Without a menu open, hovering a trigger does nothing.
    t[1].dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })); flush();
    expect(q("[role=menu]")).toBeNull();

    // A pointer moving onto another trigger switches menus on pointerenter, before the pointermove or press that follows
    // it, with nothing run on a timer in between. The menu that had focus is removed; the next one used to take focus
    // only on a timer, so focus sat on <body> in between (Bombadil: components/menubar, after End in a menu).
    t[0].focus();
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true));
    t[1].dispatchEvent(new PointerEvent("pointerenter", { pointerType: "touch" })); flush();
    expect(t[1].getAttribute("aria-expanded")).toBe("false");
    t[1].dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    flush(); await Promise.resolve(); await Promise.resolve();
    expect(t[1].getAttribute("aria-expanded")).toBe("true");
    expect(t[0].getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).not.toBe(document.body);
    expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true);
    expect(t.map((x) => x.tabIndex)).toEqual([-1, 0]);
    await user.click(item("Undo")); await settle();
    expect(q("[role=menu]")).toBeNull();
    expect(document.activeElement).toBe(t[1]);
  });

  it("checkbox and radio items: aria-checked and an indicator, selecting toggles or chooses (again too) and calls onChange, with or without it, and leaves the menu open; controlled items wait for the parent; disabled ones don't change; every part takes class", async () => {
    const onCheck = vi.fn(), onRadio = vi.fn();
    const { container, user } = mount(() => <Demo onCheck={onCheck} onRadio={onRadio} />);
    await user.click(triggers(container)[0]); await settle();
    const cb = () => q("[role=menuitemcheckbox]")!;
    const radios = () => [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
    const state = () => [cb(), ...radios()].map((e) => [e.getAttribute("aria-checked"), e.hasAttribute("data-checked"), !!e.querySelector(".ds-menubar__indicator svg")]);
    expect(state()).toEqual([["false", false, false], ["true", true, true], ["false", false, false]]);
    expect(radios()[0].parentElement!.getAttribute("role")).toBe("group");
    await user.click(cb()); await settle();
    await user.click(radios()[1]); await settle();
    expect(state()).toEqual([["true", true, true], ["false", false, false], ["true", true, true]]);
    await user.click(cb()); await settle();
    await user.click(radios()[1]); await settle();
    expect(onCheck.mock.calls).toEqual([[true], [false]]);
    expect(onRadio.mock.calls).toEqual([["b"], ["b"]]);
    expect(state()).toEqual([["false", false, false], ["false", false, false], ["true", true, true]]);
    expect(menus()).toHaveLength(1);
    await user.keyboard("{Escape}"); await settle();

    const plain = mount(() => <Demo />).container;
    await user.click(triggers(plain)[0]); await settle();
    await user.click(cb()); await settle();
    await user.click(radios()[1]); await settle();
    expect(state()).toEqual([["true", true, true], ["false", false, false], ["true", true, true]]);
    await user.keyboard("{Escape}"); await settle();

    const check = vi.fn(), pick = vi.fn();
    const [on, setOn] = createSignal(true);
    const c = mount(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger class="t">View</MenubarTrigger>
          <MenubarContent class="c">
            <MenubarLabel inset class="l">Options</MenubarLabel>
            <MenubarItem inset danger class="i">Reset</MenubarItem>
            <MenubarSeparator class="s" />
            <MenubarCheckboxItem checked={on()} onChange={check} class="k">Wrap</MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked disabled onChange={check}>Ruler</MenubarCheckboxItem>
            <MenubarRadioGroup value="x" onChange={pick} class="g">
              <MenubarRadioItem value="x" class="r">X</MenubarRadioItem>
              <MenubarRadioItem value="y" disabled>Y</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarItem>Last <MenubarShortcut class="h">F1</MenubarShortcut></MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )).container;
    expect(triggers(c)[0].className).toBe("ds-menubar__trigger t");
    await user.click(triggers(c)[0]); await settle();
    expect(menus()[0].className).toBe("ds-menu ds-menubar__content c");
    expect(["l", "i", "s", "k", "g", "r", "h"].map((x) => q(`.${x}`)!.className)).toEqual([
      "ds-menu__group-label ds-menubar__item--inset l",
      "ds-menu__item ds-menu__item--danger ds-menubar__item--inset i",
      "ds-menu__separator s",
      "ds-menu__item ds-menubar__check-item k",
      "ds-menubar__radio-group g",
      "ds-menu__item ds-menubar__check-item r",
      "ds-menu__shortcut ds-menubar__shortcut h",
    ]);
    expect(item("Reset").className).toBe("ds-menu__item ds-menu__item--danger ds-menubar__item--inset i");
    await user.click(item("Wrap")); await settle();
    expect(check).toHaveBeenCalledExactlyOnceWith(false);
    expect(item("Wrap").getAttribute("aria-checked")).toBe("true");
    setOn(false); flush();
    expect(item("Wrap").getAttribute("aria-checked")).toBe("false");
    await user.click(item("Ruler")); await user.click(item("Y")); await settle();
    expect(check).toHaveBeenCalledTimes(1);
    expect(pick).not.toHaveBeenCalled();
    expect(item("Ruler").getAttribute("aria-checked")).toBe("true");
    expect(item("Y").getAttribute("aria-disabled")).toBe("true");
    await user.click(item("Y").previousElementSibling as HTMLElement); await settle();
    expect(pick).toHaveBeenCalledExactlyOnceWith("x");
    expect(menus()).toHaveLength(1);
  });

  it("keyboard: Left/Right move between triggers (wrapping unless loop={false}), Home/End jump; Enter, Space and ArrowDown open on the first item, ArrowUp on the last; in a menu Left/Right open the neighbouring menu; Escape closes and refocuses the trigger; value, defaultValue and onValueChange", async () => {
    const onValueChange = vi.fn();
    const { container, user } = mount(() => <Demo onValueChange={onValueChange} />);
    const t = triggers(container);
    t[0].focus();
    const at = async (key: string) => { await user.keyboard(key); await settle(); return active(); };
    expect(await at("{ArrowRight}")).toBe("Edit");
    expect(t.map((x) => x.tabIndex)).toEqual([-1, 0]);
    expect(await at("{ArrowRight}")).toBe("File");
    expect(await at("{ArrowLeft}")).toBe("Edit");
    expect(await at("{Home}")).toBe("File");
    expect(await at("{End}")).toBe("Edit");
    expect(onValueChange).not.toHaveBeenCalled();
    for (const key of ["{Enter}", " "]) {
      await user.keyboard(key); await settle();
      await vi.waitFor(() => expect(active()).toBe("Undo"));
      await user.keyboard("{Escape}"); await settle();
      expect(document.activeElement).toBe(t[1]);
    }
    await user.keyboard("{Home}{ArrowUp}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("Share"));
    await user.keyboard("{Escape}"); await settle();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(q("[role=menu]")).not.toBeNull();
    await vi.waitFor(() => expect(active()).toBe("New Ctrl+N"));
    await user.keyboard("{ArrowRight}"); await settle();
    // The Edit menu is open, with focus on its first item.
    await vi.waitFor(() => expect(active()).toBe("Undo"));
    expect(t[1].getAttribute("aria-expanded")).toBe("true");
    expect(menus()).toHaveLength(1);
    await user.keyboard("{ArrowRight}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("New Ctrl+N"));
    await user.keyboard("{ArrowLeft}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("Undo"));
    await user.keyboard("{Escape}"); await settle();
    expect(q("[role=menu]")).toBeNull();
    expect(document.activeElement).toBe(t[1]);
    const edit = onValueChange.mock.calls[0][0];
    expect(edit).toMatch(/^menu-/);
    expect(onValueChange.mock.calls).toEqual([[edit], [null], [edit], [null], ["file"], [null], ["file"], [edit], ["file"], [edit], [null]]);

    const stop = mount(() => <Demo loop={false} defaultValue="file" />);
    const s = triggers(stop.container);
    // defaultValue opens the menu at mount, and it takes focus.
    expect(s[0].getAttribute("aria-expanded")).toBe("true");
    await vi.waitFor(() => expect(document.activeElement).toBe(menus()[0]));
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(s[0].getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}"); await settle();
    expect(document.activeElement).toBe(s[0]);
    expect(await at("{ArrowLeft}")).toBe("File");
    expect(await at("{End}{ArrowRight}")).toBe("Edit");
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("Undo"));
    await user.keyboard("{ArrowRight}"); await settle();
    expect(active()).toBe("Undo");
    expect(s.map((x) => x.getAttribute("aria-expanded"))).toEqual(["false", "true"]);
    await user.keyboard("{Escape}"); await settle();

    const [v, setV] = createSignal<string | null>("file");
    const change = vi.fn();
    const ctl = triggers(mount(() => <Demo value={v()} onValueChange={change} />).container);
    expect(ctl[0].getAttribute("aria-expanded")).toBe("true");
    await vi.waitFor(() => expect(document.activeElement).toBe(menus().at(-1)));
    await user.keyboard("{Escape}"); await settle();
    expect(change).toHaveBeenCalledExactlyOnceWith(null);
    expect(ctl[0].getAttribute("aria-expanded")).toBe("true");
    setV(null); await settle();
    expect(ctl[0].getAttribute("aria-expanded")).toBe("false");
  });

  it("submenu: the forward arrow, Enter or a click opens it on its first item, hovering for 100 ms opens it; the back arrow closes it and refocuses its trigger, the forward arrow in it opens the next menu; selecting in it or Escape closes every menu", async () => {
    const onSub = vi.fn();
    const { container, user } = mount(() => <Demo onSub={onSub} />);
    const file = triggers(container)[0];
    await user.click(file); await settle();
    // The menu takes focus on a deferred timer; focusing the sub trigger before that loses focus to it.
    await vi.waitFor(() => expect(q("[role=menu]")!.contains(document.activeElement)).toBe(true));
    const sub = q(".ds-menubar__sub-trigger")!;
    expect([sub.getAttribute("role"), sub.getAttribute("aria-haspopup"), sub.getAttribute("aria-expanded")]).toEqual(["menuitem", "true", "false"]);
    expect(sub.querySelector(".ds-menubar__chevron")).not.toBeNull();
    sub.focus();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(sub.getAttribute("aria-expanded")).toBe("true");
    expect(menus()).toHaveLength(2);
    expect(menus()[1].getAttribute("aria-labelledby")).toBe(sub.id);
    await vi.waitFor(() => expect(active()).toBe("Email"));
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(menus()).toHaveLength(1);
    expect(document.activeElement).toBe(sub);
    await user.keyboard("{Enter}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("Email"));
    await user.keyboard("{ArrowRight}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("Undo"));
    expect(menus()).toHaveLength(1);
    expect(onSub.mock.calls.slice(0, 3)).toEqual([[true], [false], [true]]);

    await user.keyboard("{ArrowLeft}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("New Ctrl+N"));
    await user.click(q(".ds-menubar__sub-trigger")!); await settle();
    await vi.waitFor(() => expect(active()).toBe("Email"));
    await user.click(item("Link")); await settle();
    expect(q("[role=menu]")).toBeNull();
    expect(document.activeElement).toBe(file);

    await user.click(file); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(menus()[0]));
    await user.hover(q(".ds-menubar__sub-trigger")!);
    expect(document.activeElement).toBe(q(".ds-menubar__sub-trigger"));
    await user.unhover(q(".ds-menubar__sub-trigger")!);
    await new Promise((r) => setTimeout(r, 150)); flush();
    expect(menus()).toHaveLength(1);
    await user.hover(q(".ds-menubar__sub-trigger")!);
    await new Promise((r) => setTimeout(r, 150)); await settle();
    expect(menus()).toHaveLength(2);
    expect(document.activeElement).toBe(q(".ds-menubar__sub-trigger"));
    await user.keyboard("{ArrowRight}"); await settle();
    await vi.waitFor(() => expect(active()).toBe("Email"));
    await user.keyboard("{Escape}"); await settle();
    expect(q("[role=menu]")).toBeNull();
    expect(document.activeElement).toBe(file);
  });

  it("degenerate props sanitize: blank names and values draw no name and claim a generated key, duplicate menu and radio values keep the first, disabled triggers are never the tab stop or an arrow stop, and only boolean flags, function handlers and safe hrefs count", async () => {
    const { container, user } = mount(() => (
      <Menubar aria-label="   ">
        <MenubarMenu value="file"><MenubarTrigger>File</MenubarTrigger><MenubarContent><MenubarItem>One</MenubarItem></MenubarContent></MenubarMenu>
        <MenubarMenu value="file"><MenubarTrigger>File again</MenubarTrigger><MenubarContent><MenubarItem>Two</MenubarItem></MenubarContent></MenubarMenu>
        <MenubarMenu value=""><MenubarTrigger>Blank</MenubarTrigger><MenubarContent><MenubarItem>Three</MenubarItem></MenubarContent></MenubarMenu>
      </Menubar>
    ));
    const bar = container.firstElementChild as HTMLElement;
    expect(bar.hasAttribute("aria-label")).toBe(false);
    const t = triggers(container);
    await user.click(t[0]); await settle();
    expect(menus()).toHaveLength(1);
    expect(t.map((x) => x.getAttribute("aria-expanded"))).toEqual(["true", "false", "false"]);
    await user.click(t[0]); await settle();
    expect(menus()).toHaveLength(0);
    await user.click(t[1]); await settle();
    expect(menus()).toHaveLength(1);
    expect(t.map((x) => x.getAttribute("aria-expanded"))).toEqual(["false", "true", "false"]);
    await user.click(t[1]); await settle();
    expect(menus()).toHaveLength(0);
    await user.click(t[2]); await settle();
    expect(menus()).toHaveLength(1);
    expect(t.map((x) => x.getAttribute("aria-expanded"))).toEqual(["false", "false", "true"]);
    await user.click(t[2]); await settle();
    expect(menus()).toHaveLength(0);

    const stop = mount(() => (
      <Menubar aria-label="App">
        <MenubarMenu value="a"><MenubarTrigger disabled>File</MenubarTrigger><MenubarContent><MenubarItem>One</MenubarItem></MenubarContent></MenubarMenu>
        <MenubarMenu value="b"><MenubarTrigger>Edit</MenubarTrigger><MenubarContent><MenubarItem>Two</MenubarItem></MenubarContent></MenubarMenu>
      </Menubar>
    ));
    const st = triggers(stop.container);
    expect(st.map((x) => x.tabIndex)).toEqual([-1, 0]);
    st[1].focus();
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(st[1]);
    expect(st.map((x) => x.tabIndex)).toEqual([-1, 0]);
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement).toBe(st[1]);

    const flags = mount(() => (
      <Menubar aria-label="App">
        <MenubarMenu value="a"><MenubarTrigger>Edit</MenubarTrigger><MenubarContent>
          <MenubarLabel inset={"x" as never}>{"  "}</MenubarLabel>
          <MenubarItem danger={"yes" as never} inset={1 as never} disabled={"yes" as never} onSelect={"no" as never} href="javascript:alert(1)">Bad</MenubarItem>
          <MenubarCheckboxItem defaultChecked={1 as never}>Wrap</MenubarCheckboxItem>
          <MenubarItem>Ok <MenubarShortcut>{"  "}</MenubarShortcut></MenubarItem>
        </MenubarContent></MenubarMenu>
      </Menubar>
    ));
    await user.click(triggers(flags.container)[0]); await settle();
    const bad = item("Bad");
    expect(bad.tagName).toBe("DIV");
    expect(bad.hasAttribute("href")).toBe(false);
    expect(bad.className).toBe("ds-menu__item");
    expect(bad.hasAttribute("aria-disabled")).toBe(false);
    expect(bad.hasAttribute("data-disabled")).toBe(false);
    expect(q(".ds-menu__group-label")).toBeNull();
    expect(q(".ds-menubar__shortcut")).toBeNull();
    expect(item("Wrap").getAttribute("aria-checked")).toBe("false");
    await user.click(bad); await settle();
    expect(q("[role=menu]")).toBeNull();

    const pick = vi.fn();
    const radios = mount(() => (
      <Menubar aria-label="App">
        <MenubarMenu value="a"><MenubarTrigger>Edit</MenubarTrigger><MenubarContent>
          <MenubarRadioGroup defaultValue="" onChange={pick}>
            <MenubarRadioItem value="">Blank</MenubarRadioItem>
            <MenubarRadioItem value="x">X</MenubarRadioItem>
            <MenubarRadioItem value="x">X again</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent></MenubarMenu>
      </Menubar>
    ));
    await user.click(triggers(radios.container)[0]); await settle();
    const r = [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
    expect(r.map((e) => e.textContent)).toEqual(["X"]);
    expect(r[0].getAttribute("aria-checked")).toBe("false");
    await user.click(r[0]); await settle();
    expect(pick).toHaveBeenCalledExactlyOnceWith("x");
    expect(r[0].getAttribute("aria-checked")).toBe("true");
  });
});
  it("MenubarContent and MenubarSubContent take no disabled (type-level): disabling belongs on the trigger and items", () => {
    // @ts-expect-error a panel has no disabled state
    void (() => <MenubarContent disabled><MenubarItem>One</MenubarItem></MenubarContent>);
    // @ts-expect-error a submenu panel has no disabled state either
    void (() => <MenubarSubContent disabled><MenubarItem>One</MenubarItem></MenubarSubContent>);
  });

