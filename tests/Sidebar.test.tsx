import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset, SidebarSeparator, useSidebar,
} from "../packages/core/src/components/Sidebar";

const demo = (p: { collapsible?: "offcanvas" | "icon" | "none"; side?: "left" | "right"; defaultOpen?: boolean; open?: boolean; onOpenChange?: (o: boolean) => void; shortcut?: boolean } = {}) => () => (
  <SidebarProvider defaultOpen={p.defaultOpen} open={p.open} onOpenChange={p.onOpenChange} shortcut={p.shortcut}>
    <Sidebar collapsible={p.collapsible} side={p.side}>
      <SidebarHeader>Head</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Nav</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton isActive>Home</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton href="#x">Link</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarSeparator />
      </SidebarContent>
      <SidebarFooter>Foot</SidebarFooter>
    </Sidebar>
    <SidebarInset><SidebarTrigger /></SidebarInset>
  </SidebarProvider>
);
const sb = (c: HTMLElement) => c.querySelector(".ds-sidebar")!;

describe("Sidebar", () => {
  it("renders nav and main landmarks and menu buttons; the trigger, Ctrl+B and Cmd+B toggle it, shortcut=false disables", async () => {
    const { container, user, settle } = mount(demo({ side: "right" }));
    const n = sb(container);
    expect(n.tagName).toBe("NAV");
    expect(n.getAttribute("aria-label")).toBe("Sidebar");
    expect(n.getAttribute("data-side")).toBe("right");
    expect(n.getAttribute("data-collapsible")).toBe("offcanvas");
    expect(n.getAttribute("data-state")).toBe("expanded");
    expect(container.querySelector(".ds-sidebar__inset")!.tagName).toBe("MAIN");
    // The active item gets aria-current and data-active; others do not.
    const [a, b] = Array.from(container.querySelectorAll(".ds-sidebar__button"));
    expect(a.getAttribute("aria-current")).toBe("page");
    expect(a.getAttribute("data-active")).toBe("true");
    expect(b.hasAttribute("aria-current")).toBe(false);
    expect(b.tagName).toBe("A");
    expect(a.getAttribute("type")).toBe("button");
    const t = container.querySelector(".ds-sidebar__trigger")!;
    expect(t.getAttribute("aria-label")).toBe("Toggle sidebar");
    expect(t.getAttribute("aria-expanded")).toBe("true");
    await user.click(t);
    await settle();
    expect(sb(container).getAttribute("data-state")).toBe("collapsed");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(sb(container).hasAttribute("inert")).toBe(true);
    await user.click(t);
    await settle();
    expect(sb(container).getAttribute("data-state")).toBe("expanded");
    await user.keyboard("{Control>}b{/Control}");
    await settle();
    expect(sb(container).getAttribute("data-state")).toBe("collapsed");
    await user.keyboard("{Meta>}b{/Meta}");
    await settle();
    expect(sb(container).getAttribute("data-state")).toBe("expanded");
    const off = mount(demo({ shortcut: false }));
    await user.keyboard("{Control>}b{/Control}");
    await settle();
    expect(sb(off.container).getAttribute("data-state")).toBe("expanded");
  });
  it("icon mode collapses without inert; none never collapses", async () => {
    const i = mount(demo({ collapsible: "icon", defaultOpen: false }));
    expect(sb(i.container).getAttribute("data-state")).toBe("collapsed");
    expect(sb(i.container).hasAttribute("inert")).toBe(false);
    const n = mount(demo({ collapsible: "none", defaultOpen: false }));
    expect(sb(n.container).getAttribute("data-state")).toBe("expanded");
  });
  it("controlled open and onOpenChange", async () => {
    const calls: boolean[] = [];
    const { container, user, settle } = mount(demo({ open: true, onOpenChange: (o) => calls.push(o) }));
    await user.click(container.querySelector(".ds-sidebar__trigger")!);
    await settle();
    expect(calls).toEqual([false]);
    expect(sb(container).getAttribute("data-state")).toBe("expanded");
  });
  it("useSidebar exposes state and throws outside provider; setOpen(false) with focus inside rescues focus to the trigger", async () => {
    let ctx: ReturnType<typeof useSidebar> | undefined;
    const C = () => { ctx = useSidebar(); return <span />; };
    mount(() => <SidebarProvider defaultOpen={false}><C /></SidebarProvider>);
    expect(ctx!.open()).toBe(false);
    expect(() => mount(() => <C />)).toThrow();
    // Closing through the context (not a trigger, key or scrim) must rescue focus the same way: the sidebar turns
    // inert, so a focused menu button would otherwise drop focus to the top of the page.
    const { container, settle } = mount(() => (
      <SidebarProvider>
        <Sidebar><SidebarContent><SidebarMenu><SidebarMenuItem><SidebarMenuButton>Home</SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarContent></Sidebar>
        <SidebarInset><SidebarTrigger /><C /></SidebarInset>
      </SidebarProvider>
    ));
    container.querySelector<HTMLElement>(".ds-sidebar__button")!.focus();
    expect(document.activeElement).toBe(container.querySelector(".ds-sidebar__button"));
    ctx!.setOpen(false);
    await settle();
    expect(sb(container).getAttribute("data-state")).toBe("collapsed");
    expect(document.activeElement).toBe(container.querySelector(".ds-sidebar__trigger"));
  });
  it("merges class and attributes on parts; a trigger onClick that calls preventDefault() stops the toggle", async () => {
    useStyles("packages/core/src/components/Sidebar.css");
    const { container, user, settle } = mount(() => (
      <SidebarProvider class="p" data-a="1">
        <Sidebar class="s"><SidebarContent class="c" /></Sidebar>
        <SidebarTrigger aria-label="Menu" onClick={(e) => e.preventDefault()} />
      </SidebarProvider>
    ));
    expect(container.querySelector(".ds-sidebar-provider.p")!.getAttribute("data-a")).toBe("1");
    expect(sb(container).classList.contains("s")).toBe(true);
    expect(container.querySelector(".ds-sidebar__content.c")).toBeTruthy();
    const t = container.querySelector(".ds-sidebar__trigger")!;
    // A fixed 32px control: it must not shrink in a flex bar beside a long label (measured 16px wide in Chrome).
    expect([getComputedStyle(t).flexShrink, getComputedStyle(t).minWidth, getComputedStyle(t).width]).toEqual(["0", "32px", "32px"]);
    expect(t.getAttribute("aria-label")).toBe("Menu");
    await user.click(t);
    await settle();
    expect(sb(container).getAttribute("data-state")).toBe("expanded");
  });
});

describe("Sidebar narrow provider", () => {
  it("starts closed below 640px, shows a scrim when opened, closes on scrim click and Escape, reopens when it widens", async () => {
    const callbacks: (() => void)[] = [];
    const calls: boolean[] = [];
    let width = 375;
    const RO = globalThis.ResizeObserver;
    const rect = HTMLElement.prototype.getBoundingClientRect;
    (globalThis as any).ResizeObserver = class { constructor(cb: () => void) { callbacks.push(cb); } observe() {} disconnect() {} };
    HTMLElement.prototype.getBoundingClientRect = function () { return { width: this.classList.contains("ds-sidebar-provider") ? width : 0 } as DOMRect; };
    try {
      const { container } = mount(demo({ onOpenChange: (o) => calls.push(o) }));
      callbacks.forEach((cb) => cb());
      await Promise.resolve();
      const nav = () => container.querySelector(".ds-sidebar")!;
      const scrim = () => container.querySelector(".ds-sidebar-provider__scrim") as HTMLElement | null;
      expect(nav().getAttribute("data-state")).toBe("collapsed");
      expect(calls).toEqual([false]);
      expect(scrim()).toBeNull();
      (container.querySelector(".ds-sidebar__trigger") as HTMLElement).click();
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("expanded");
      scrim()!.click();
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("collapsed");
      (container.querySelector(".ds-sidebar__trigger") as HTMLElement).click();
      await Promise.resolve();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("collapsed");
      // Escape with focus in the open sidebar: it turns inert, so focus goes to the toggle rather than the top of the page.
      (container.querySelector(".ds-sidebar__trigger") as HTMLElement).click();
      await Promise.resolve();
      nav().querySelector<HTMLElement>("a, button")!.focus();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("collapsed");
      expect(document.activeElement).toBe(container.querySelector(".ds-sidebar__trigger"));
      width = 800;
      callbacks.forEach((cb) => cb());
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("expanded");
      expect(calls.at(-1)).toBe(true);
      expect(scrim()).toBeNull();
      // Narrowing with focus inside the sidebar turns it inert, so focus goes to the toggle (as Escape does).
      width = 800;
      callbacks.forEach((cb) => cb());
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("expanded");
      nav().querySelector<HTMLElement>("a, button")!.focus();
      width = 375;
      callbacks.forEach((cb) => cb());
      await Promise.resolve();
      expect(nav().getAttribute("data-state")).toBe("collapsed");
      expect(document.activeElement).toBe(container.querySelector(".ds-sidebar__trigger"));
      // Narrowing also works with no onOpenChange to call.
      width = 375;
      const bare = mount(demo());
      callbacks.forEach((cb) => cb());
      await Promise.resolve();
      expect(bare.container.querySelector(".ds-sidebar")!.getAttribute("data-state")).toBe("collapsed");
    } finally {
      (globalThis as any).ResizeObserver = RO;
      HTMLElement.prototype.getBoundingClientRect = rect;
    }
  });
});

describe("Sidebar degenerate props", () => {
  it("sanitizes unknown side/collapsible, blank names, non-boolean state and dangerous hrefs", async () => {
    const navOf = (props: Record<string, unknown>) => {
      const { container } = mount(() => (
        <SidebarProvider>
          <Sidebar {...(props as any)}><SidebarContent>X</SidebarContent></Sidebar>
          <SidebarInset><SidebarTrigger /></SidebarInset>
        </SidebarProvider>
      ));
      return container;
    };
    for (const p of [{ side: "top", collapsible: "weird" }, { side: "", collapsible: 42 }, {}]) {
      const c = navOf(p);
      expect(sb(c).classList.contains("ds-sidebar--left")).toBe(true);
      expect(sb(c).getAttribute("data-side")).toBe("left");
      expect(sb(c).getAttribute("data-collapsible")).toBe("offcanvas");
    }
    expect(sb(navOf({ "aria-label": "   " })).getAttribute("aria-label")).toBe("Sidebar");
    expect(sb(navOf({ "aria-label": 42 })).getAttribute("aria-label")).toBe("Sidebar");
    // Only booleans count (as in Collapse): "false"/0 close, a non-boolean defaultOpen reads as the default (open).
    const stateOf = (props: Record<string, unknown>) => {
      const { container } = mount(() => (
        <SidebarProvider {...(props as any)}>
          <Sidebar><SidebarContent>X</SidebarContent></Sidebar>
          <SidebarInset />
        </SidebarProvider>
      ));
      return sb(container).getAttribute("data-state");
    };
    expect(stateOf({ open: "false" })).toBe("collapsed");
    expect(stateOf({ open: 0 })).toBe("collapsed");
    expect(stateOf({ defaultOpen: 0 })).toBe("expanded");
    expect(stateOf({ defaultOpen: "false" })).toBe("expanded");
    expect(stateOf({ defaultOpen: false })).toBe("collapsed");

    const buttonOf = (props: Record<string, unknown>) => {
      const { container } = mount(() => (
        <SidebarProvider>
          <Sidebar><SidebarContent><SidebarMenu><SidebarMenuItem>
            <SidebarMenuButton {...(props as any)} />
          </SidebarMenuItem></SidebarMenu></SidebarContent></Sidebar>
          <SidebarInset />
        </SidebarProvider>
      ));
      return container.querySelector(".ds-sidebar__button");
    };
    // Blank/dangerous hrefs draw a button, not a dead or scriptable anchor; padded hrefs trim.
    for (const href of ["javascript:alert(1)", "\tjavascript:alert(1)", "data:text/html,x", "   ", ""]) {
      const el = buttonOf({ href, children: "X" })!;
      expect(el.tagName).toBe("BUTTON");
      expect(el.hasAttribute("href")).toBe(false);
    }
    expect(buttonOf({ href: "  /ok  ", children: "X" })!.getAttribute("href")).toBe("/ok");
    // Only boolean true is active/disabled; a disabled link draws a disabled button.
    expect(buttonOf({ isActive: "false", children: "X" })!.hasAttribute("aria-current")).toBe(false);
    const dis = buttonOf({ href: "/x", disabled: true, children: "X" })!;
    expect(dis.tagName).toBe("BUTTON");
    expect(dis.hasAttribute("disabled")).toBe(true);
    // A blank _blank rel never defeats the noopener guard.
    const ext = buttonOf({ href: "/x", target: " _blank ", rel: "  ", children: "X" })!;
    expect(ext.getAttribute("target")).toBe("_blank");
    expect(ext.getAttribute("rel")).toBe("noopener noreferrer");
    // Blank children with no icon draw nothing; an icon alone is a legitimate item.
    expect(buttonOf({ children: "   " })).toBeNull();
    expect(buttonOf({ children: undefined })).toBeNull();
    expect(buttonOf({ icon: <b>i</b>, children: "   " })!.tagName).toBe("BUTTON");
    // A blank trigger label reads as the default, blank children fall back to the icon.
    const { container } = mount(() => (
      <SidebarProvider><Sidebar><SidebarContent>X</SidebarContent></Sidebar>
        <SidebarInset><SidebarTrigger aria-label="   ">{""}</SidebarTrigger></SidebarInset>
      </SidebarProvider>
    ));
    const t = container.querySelector(".ds-sidebar__trigger")!;
    expect(t.getAttribute("aria-label")).toBe("Toggle sidebar");
    expect(t.querySelector("svg")).toBeTruthy();
  });
});
