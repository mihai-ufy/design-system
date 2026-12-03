import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Drawer } from "../src/components/Drawer";

const dlg = () => document.querySelector('[role="dialog"]') as HTMLElement | null;

describe("Drawer", () => {
  it("opens via trigger and fires onOpenChange", async () => {
    const fn = vi.fn();
    const { user, container } = mount(() => <Drawer trigger={<button>Open</button>} title="T" onOpenChange={fn} />);
    expect(dlg()).toBeNull();
    expect(container.querySelector(".ds-modal__trigger")).not.toBeNull();
    await user.click(container.querySelector("button")!); await settle();
    expect(dlg()).not.toBeNull();
    expect(fn).toHaveBeenCalledWith(true);
  });
  it("no trigger wrapper without trigger", () => {
    const { container } = mount(() => <Drawer title="T" />);
    expect(container.querySelector(".ds-modal__trigger")).toBeNull();
  });
  it("side defaults to right; left/bottom apply", async () => {
    mount(() => <Drawer defaultOpen title="x" />);
    await settle();
    expect(dlg()!.className).toContain("ds-drawer--right");
  });
  it("side left", async () => {
    mount(() => <Drawer defaultOpen title="x" side="left" />);
    await settle();
    expect(dlg()!.className).toContain("ds-drawer--left");
    expect(dlg()!.className).not.toContain("ds-drawer--right");
  });
  it("side bottom", async () => {
    mount(() => <Drawer defaultOpen title="x" side="bottom" />);
    await settle();
    expect(dlg()!.className).toContain("ds-drawer--bottom");
  });
  it("labels dialog by title and description; renders parts", async () => {
    mount(() => <Drawer defaultOpen title="Ttl" description="Dsc" actions={<button>Go</button>}><p>Body</p></Drawer>);
    await settle();
    const t = document.querySelector(".ds-drawer__title")!;
    const d = document.querySelector(".ds-drawer__description")!;
    expect(t.textContent).toBe("Ttl");
    expect(dlg()!.getAttribute("aria-labelledby")).toBe(t.id);
    expect(dlg()!.getAttribute("aria-describedby")).toBe(d.id);
    expect(document.querySelector(".ds-drawer__body")!.textContent).toBe("Body");
    expect(document.querySelector(".ds-drawer__actions")!.textContent).toBe("Go");
    expect(document.querySelector(".ds-modal__overlay")).not.toBeNull();
    expect(document.querySelector(".ds-drawer__header")).not.toBeNull();
  });
  it("omits description and actions when absent", async () => {
    mount(() => <Drawer defaultOpen title="x" />);
    await settle();
    expect(document.querySelector(".ds-drawer__description")).toBeNull();
    expect(document.querySelector(".ds-drawer__actions")).toBeNull();
  });
  it("close button and Escape close", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Drawer defaultOpen title="x" onOpenChange={fn} />);
    await settle();
    const c = document.querySelector(".ds-modal__close")!;
    expect(c.getAttribute("aria-label")).toBe("Close");
    await user.click(c); await settle();
    expect(fn).toHaveBeenCalledWith(false);
    expect(dlg()).toBeNull();
  });
  it("Escape closes", async () => {
    const { user } = mount(() => <Drawer defaultOpen title="x" />);
    await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(dlg()).toBeNull();
  });
  it("controlled open", async () => {
    const [o, setO] = createSignal(true);
    mount(() => <Drawer open={o()} title="x" />);
    await settle();
    expect(dlg()).not.toBeNull();
    setO(false); await settle();
    expect(dlg()).toBeNull();
  });
  it("onOpenAutoFocus can take over initial focus", async () => {
    const fn = vi.fn((e: Event) => { e.preventDefault(); (document.querySelector("#second") as HTMLElement).focus(); });
    mount(() => <Drawer defaultOpen title="x" onOpenAutoFocus={fn}><button>first</button><button id="second">second</button></Drawer>);
    await settle();
    await vi.waitFor(() => expect(fn).toHaveBeenCalledTimes(1)); // the focus trap waits for a paint
    expect(document.activeElement?.id).toBe("second");
  });
  it("focuses the first tabbable on open without scrolling the page", async () => {
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    mount(() => <Drawer defaultOpen title="x" actions={<button id="apply">Apply</button>}><input id="first" /></Drawer>);
    await settle();
    await vi.waitFor(() => expect(document.activeElement?.id).toBe("first"));
    const call = focus.mock.contexts.findIndex((el) => (el as HTMLElement).id === "first");
    expect(focus.mock.calls[call][0]).toEqual({ preventScroll: true });
    focus.mockRestore();
  });
  it("class goes on the drawer panel", async () => {
    mount(() => <Drawer defaultOpen title="T" class="mine">x</Drawer>);
    await settle();
    expect(document.querySelector('[role="dialog"]')!.classList.contains("mine")).toBe(true);
  });
});
