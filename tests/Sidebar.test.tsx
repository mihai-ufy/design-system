import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset, SidebarSeparator, useSidebar,
} from "../src/components/Sidebar";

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
  it("useSidebar exposes state and throws outside provider", () => {
    let ctx: ReturnType<typeof useSidebar> | undefined;
    const C = () => { ctx = useSidebar(); return <span />; };
    mount(() => <SidebarProvider defaultOpen={false}><C /></SidebarProvider>);
    expect(ctx!.open()).toBe(false);
    expect(() => mount(() => <C />)).toThrow();
  });
  it("merges class and attributes on parts; a trigger onClick that calls preventDefault() stops the toggle", async () => {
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
