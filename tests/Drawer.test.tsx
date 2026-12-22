import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Drawer } from "../packages/core/src/components/Drawer";
import { Button } from "../packages/core/src/components/Button";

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
  // One side per row; the first row is the omitted-prop default.
  it.each([[undefined, "ds-drawer--right"], ["left", "ds-drawer--left"], ["bottom", "ds-drawer--bottom"]] as const)(
    "side %s -> %s", async (side, cls) => {
      mount(() => <Drawer defaultOpen title="x" side={side} />);
      await settle();
      expect(dlg()!.className).toContain(cls);
      for (const other of ["ds-drawer--left", "ds-drawer--right", "ds-drawer--bottom"].filter((c) => c !== cls))
        expect(dlg()!.className).not.toContain(other);
    });
  it("labels dialog by title and description; renders parts", async () => {
    useStyles("packages/core/src/components/Drawer.css");
    mount(() => <Drawer defaultOpen title="Ttl" description="Dsc" actions={<Button>Go</Button>}><p>Body</p></Drawer>);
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
    // A long unbreakable word breaks inside the panel (inherited from .ds-drawer) instead of painting past it.
    for (const el of [dlg()!, t, d, document.querySelector(".ds-drawer__body")!])
      expect(getComputedStyle(el).overflowWrap).toBe("break-word");
    expect(getComputedStyle(dlg()!).overflow).toBe("hidden");
    expect(getComputedStyle(document.querySelector(".ds-drawer__body")!).minHeight).toBe("0px");
    // Long action labels wrap: the row wraps, and a Button in it can shrink and wrap its own label.
    const actions = document.querySelector(".ds-drawer__actions")!;
    expect(getComputedStyle(actions).flexWrap).toBe("wrap");
    const actionBtn = getComputedStyle(actions.querySelector(".ds-btn")!);
    expect([actionBtn.minWidth, actionBtn.maxWidth, actionBtn.whiteSpace]).toEqual(["0px", "100%", "normal"]);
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
